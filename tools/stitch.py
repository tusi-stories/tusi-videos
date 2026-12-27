#!/usr/bin/env python3
"""Assemble the final video from the segment MP4s. No browser needed.

Usage (run from the engine folder):
    python3 tools/stitch.py [SEGMENTS_DIR] [OUT_DIR]
    defaults: work/segments  out

- Reads SEGMENTS_DIR/film_info.json (written by tools/shard.py) for the
  film's duration, audio files and sfx volume.
- Concatenates seg_00.mp4 .. seg_19.mp4 (skips any that are missing) with
  ffmpeg's concat demuxer, video stream-copy. Every segment starts with a
  keyframe, so the copy is clean. If the copied result has the wrong
  duration, it falls back to a full re-encode at the same quality.
- Mixes the voice (public/vo.wav, converted from public/vo.mp3 first when
  only the mp3 is there) and the sound effects (public/sfx.wav / sfx.mp3)
  with the SAME audio filter the engine's own encode() uses
  (voice full, sfx at sfxVolume, amix, limiter).
- Writes OUT_DIR/FINAL.mp4 (1920x1080, 24 fps, +faststart) and
  OUT_DIR/FINAL_small.mp4 (854x480, CRF 28, 64k audio, for slow internet),
  then verifies both with ffprobe (duration and audio+video streams).

Exit 0 when both files are verified. Exit 1 otherwise.
"""
import sys, os, json, subprocess, glob

SEG_DIR = sys.argv[1] if len(sys.argv) > 1 else 'work/segments'
OUT_DIR = sys.argv[2] if len(sys.argv) > 2 else 'out'

def run(*a):
    subprocess.run(list(a), check=True)

def ffprobe_dur(path):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries',
                        'format=duration', '-of', 'csv=p=0', path],
                       capture_output=True, text=True)
    try:
        return float(r.stdout.strip())
    except ValueError:
        return -1

def has_stream(path, kind):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', kind[0],
                        '-show_entries', 'stream=codec_type',
                        '-of', 'csv=p=0', path], capture_output=True, text=True)
    return kind in r.stdout

def ensure_wav(mp3, wav):
    """public/*.wav is generated in CI from the committed *.mp3 (wav files are
    ~86 MB for 15 min and must NOT be committed to the repo)."""
    if os.path.exists(wav):
        return wav
    if os.path.exists(mp3):
        run('ffmpeg', '-y', '-v', 'error', '-i', mp3, '-ar', '48000', wav)
        return wav
    return None

def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    info_path = os.path.join(SEG_DIR, 'film_info.json')
    if not os.path.exists(info_path):
        print(f'STITCH FAILED: {info_path} missing (no shard wrote it)'); sys.exit(1)
    i = json.load(open(info_path))
    dur, sfx_vol = float(i['dur']), float(i.get('sfxVolume', 1))
    segs = sorted(glob.glob(os.path.join(SEG_DIR, 'seg_*.mp4')))
    if not segs:
        print(f'STITCH FAILED: no seg_*.mp4 in {SEG_DIR}'); sys.exit(1)
    print(f'{len(segs)} segments, film {dur:.1f}s', flush=True)
    lst = os.path.join(SEG_DIR, 'concat.txt')
    with open(lst, 'w') as f:
        for s in segs:
            f.write(f"file '{os.path.abspath(s)}'\n")

    vo = ensure_wav('public/vo.mp3', 'public/vo.wav')
    sfx = ensure_wav('public/sfx.mp3', 'public/sfx.wav')
    if i.get('sfx') and not sfx:
        print('note: film wants sfx but no public/sfx.mp3 or sfx.wav found; '
              'continuing without sound effects', flush=True)
        sfx = None
    if i.get('audio') and not vo:
        print('note: film wants a voice-over but no public/vo.mp3 or vo.wav '
              'found; continuing video-only', flush=True)
        vo = None

    final = os.path.join(OUT_DIR, 'FINAL.mp4')
    # Audio graph identical to studio.py encode(): voice full, sfx at
    # sfxVolume, amix, limiter. Inputs: 0 = concat video, 1 = voice, 2 = sfx.
    inputs, filt, amap = ['-f', 'concat', '-safe', '0', '-i', lst], [], None
    n_inputs = 1  # input 0 is the concat video
    if vo:
        inputs += ['-i', vo]  # input 1
        n_inputs = 2
        filt.append('[1:a]aresample=48000,aformat=channel_layouts=stereo[v]')
        amap = '[v]'
    if sfx:
        sfx_idx = n_inputs  # input 2 when a voice is present, else input 1
        inputs += ['-i', sfx]
        n_inputs += 1
        filt.append(f'[{sfx_idx}:a]aresample=48000,aformat=channel_layouts=stereo,'
                    f'volume={sfx_vol}[s]')
        amap = '[o]' if vo else '[s]'
        if vo:
            filt.append('[v][s]amix=2:normalize=0,alimiter=limit=.97:level=0[o]')
    cmd = ['ffmpeg', '-y', '-v', 'error', *inputs]
    if filt:
        cmd += ['-filter_complex', ';'.join(filt), '-map', '0:v', '-map', amap,
                '-c:a', 'aac', '-b:a', '192k']
    cmd += ['-c:v', 'copy', '-t', f'{dur:.3f}', '-movflags', '+faststart', final]
    run(*cmd)
    # Stream-copy concat is clean when every segment starts with a keyframe
    # (they do). If the duration is wrong anyway, re-encode as a fallback.
    if abs(ffprobe_dur(final) - dur) > 1.0:
        print('stream-copy result has the wrong duration; re-encoding',
              flush=True)
        cmd2 = ['ffmpeg', '-y', '-v', 'error', *inputs]
        if filt:
            cmd2 += ['-filter_complex', ';'.join(filt), '-map', '0:v', '-map',
                     amap, '-c:a', 'aac', '-b:a', '192k']
        cmd2 += ['-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20',
                 '-preset', 'medium', '-t', f'{dur:.3f}', '-movflags',
                 '+faststart', final]
        run(*cmd2)
    small = os.path.join(OUT_DIR, 'FINAL_small.mp4')
    run('ffmpeg', '-y', '-v', 'error', '-i', final, '-vf', 'scale=854:480',
        '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '28', '-preset',
        'medium', '-c:a', 'aac', '-b:a', '64k', small)
    for p in (final, small):
        d = ffprobe_dur(p)
        if d < 0 or abs(d - dur) > 1.0 or not has_stream(p, 'video') \
                or (vo and not has_stream(p, 'audio')):
            print(f'STITCH FAILED: {p} did not verify '
                  f'(duration {d:.2f}s, expected {dur:.1f}s)'); sys.exit(1)
        print(f'{p}  {d:.1f}s  {os.path.getsize(p) / 1e6:.1f} MB', flush=True)
    print('stitch done', flush=True)

if __name__ == '__main__':
    main()
