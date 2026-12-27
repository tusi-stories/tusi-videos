#!/usr/bin/env python3
"""Render ONE frame-range shard of the film, using the engine's own tools.

Usage (run from the engine folder):
    BUDGET=5400 SS=1 python3 tools/shard.py SHARD_INDEX SHARD_COUNT [--engine DIR]

- Reads the film with the engine's own info() (same Stage, same shots).
- Splits the film's frames into SHARD_COUNT contiguous ranges and renders
  only this shard's range, with the engine's own frames() worker machinery
  (Playwright + SwiftShader, up to 4 local workers, skips frames that
  already exist, so a re-run resumes instead of starting over).
- Encodes the shard's frames into ONE segment video, work/seg_NN.mp4
  (1920x1080, 24 fps, CRF 20, preset medium, video only).
  Segments are small enough for GitHub's free 500 MB artifact storage;
  raw frames are not (25,548 frames x ~79 KB = ~2.0 GB).
- Writes work/film_info.json (fps, size, duration, audio, sfx, total frames)
  so the stitch job can assemble the video without launching a browser.
- Deletes the shard's frame JPGs after the segment is verified, to save disk.

Exit 0 when the segment exists and is verified. Exit 1 when frames are
still missing (re-run the same command: it resumes).
"""
import sys, os, json, subprocess, shutil

def fail(msg):
    print('SHARD FAILED: ' + msg, flush=True); sys.exit(1)

def main():
    raw = sys.argv[1:]
    args, engine = [], '.'
    skip_next = False
    for k, a in enumerate(raw):
        if skip_next:
            skip_next = False
            continue
        if a == '--engine':
            engine = raw[k + 1]
            skip_next = True
        elif a.startswith('--engine='):
            engine = a.split('=', 1)[1]
        elif a.startswith('--'):
            continue
        else:
            args.append(a)
    if len(args) != 2:
        print(__doc__); sys.exit(2)
    idx, count = int(args[0]), int(args[1])
    if not (0 <= idx < count):
        fail(f'shard index {idx} out of range for {count} shards')
    os.chdir(os.path.abspath(engine))
    sys.path.insert(0, os.path.join(os.getcwd(), 'tools'))
    import studio  # the engine's own render machinery (tools/studio.py)
    # Same as every studio.py command: install what is missing (npm deps,
    # Python deps, Chromium) and no-op when everything is already there.
    studio.setup()

    js, _v = studio.bundle()
    i = studio.info(js)
    fps, W, H = i['fps'], i['W'], i['H']
    total = int(round(i['dur'] * fps))
    # Even split: first (total % count) shards get one extra frame.
    base, rem = divmod(total, count)
    start = idx * base + min(idx, rem)
    end = start + base + (1 if idx < rem else 0)
    print(f'shard {idx}/{count}: frames {start}..{end - 1} of {total} '
          f'({i["dur"]:.1f}s, {fps} fps, {W}x{H})', flush=True)

    info = dict(i, total_frames=total, shard=idx, shards=count,
                start_frame=start, end_frame=end)
    json.dump(info, open('work/film_info.json', 'w'), indent=0)

    seg = f'work/seg_{idx:02d}.mp4'
    if start >= end:
        print('empty shard: nothing to render', flush=True)
        return
    folder = 'work/seg_frames'
    items = [(f'{k:05d}', round(k / fps, 5)) for k in range(start, end)]
    ss = float(os.environ.get('SS', 1))
    if not studio.frames(js, folder, W, H, ss, items):
        fail('frames still missing (budget ran out). Re-run to continue.')
    seg_dur = (end - start) / fps
    # Frames are named by their GLOBAL number (00200.jpg ...), so ffmpeg
    # must start reading at `start`, not at 0 (its default). Without this,
    # every shard with start > 0 fails with "Could find no file ... 0-4"
    # (shard 0 worked only because it starts at 0).
    studio.run('ffmpeg', '-y', '-v', 'error', '-framerate', str(fps),
               '-start_number', str(start),
               '-i', f'{folder}/%05d.jpg', '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
               '-crf', '20', '-preset', 'medium', '-t', f'{seg_dur:.3f}', seg)
    # Verify the segment before deleting the frames.
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries',
                        'format=duration', '-of', 'csv=p=0', seg],
                       capture_output=True, text=True)
    try:
        d = float(r.stdout.strip())
    except ValueError:
        fail(f'segment {seg} did not encode (ffprobe: {r.stderr[:200]})')
    if abs(d - seg_dur) > 0.6:
        fail(f'segment {seg} is {d:.2f}s, expected {seg_dur:.2f}s')
    print(f'{seg}  {d:.2f}s  {os.path.getsize(seg) / 1e6:.1f} MB', flush=True)
    shutil.rmtree(folder, ignore_errors=True)
    print('shard done', flush=True)

if __name__ == '__main__':
    main()
