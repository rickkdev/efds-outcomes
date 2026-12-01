"""Prepare the approved edit's source clips and mix for local Remotion rendering."""
from pathlib import Path
import json
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parent
PUBLIC = ROOT / 'public'
EDIT = json.loads((REPO / 'media/aftermovie-edit.json').read_text())
FPS = EDIT['fps']
DURATION = EDIT['frames'] / FPS


def run(*args):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *map(str, args)], check=True)


PUBLIC.mkdir(exist_ok=True)
(ROOT / 'out').mkdir(exist_ok=True)
for path in (ROOT / 'assets').iterdir():
    if path.suffix in {'.ttf', '.wav'}:
        shutil.copy2(path, PUBLIC / path.name)
for path in (REPO / 'assets/media/montage').glob('*.mp4'):
    shutil.copy2(path, PUBLIC / path.name)

for clip in EDIT['dialogue']:
    source = REPO / clip['source']
    duration = clip['frames'] / FPS
    run('-ss', clip['sourceStart'], '-i', source, '-an', '-vf',
        f'crop=iw:trunc(ih*0.72/2)*2:0:0,fps={FPS},trim=duration={duration},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=1',
        '-frames:v', clip['frames'], '-c:v', 'libx264', '-preset', 'fast',
        '-crf', '17', '-pix_fmt', 'yuv420p', PUBLIC / f"{clip['id']}.mp4")
    run('-ss', clip['sourceStart'], '-i', source, '-vn', '-af',
        f'asetpts=PTS-STARTPTS,atrim=duration={duration},highpass=f=85,lowpass=f=10500,loudnorm=I=-16:TP=-2:LRA=7,aresample=48000,apad,atrim=duration={duration},afade=t=in:d=0.008,afade=t=out:st={duration-.012}:d=0.012,asetpts=PTS-STARTPTS',
        '-ar', '48000', PUBLIC / f"{clip['id']}.wav")

for scene in EDIT['scenes']:
    if scene['kind'] == 'proposal':
        run('-ss', scene['sourceStart'], '-i', REPO / scene['source'],
            '-t', (scene['to'] - scene['from']) / FPS, '-an',
            '-vf', f'fps={FPS},scale=1280:-2', '-c:v', 'libx264',
            '-preset', 'fast', '-crf', '18', '-pix_fmt', 'yuv420p',
            PUBLIC / f"proposal-{scene['id']}.mp4")
    if scene.get('brollKind') == 'presentation':
        evidence = scene['brollEvidence']
        run('-ss', evidence['sourceStart'], '-i', REPO / evidence['source'],
            '-t', (scene['to'] - scene['from']) / FPS + .2, '-an',
            '-vf', f'fps={FPS},scale=1280:-2', '-c:v', 'libx264',
            '-preset', 'fast', '-crf', '18', '-pix_fmt', 'yuv420p',
            PUBLIC / f"{scene['broll']}.mp4")

run('-ss', EDIT['music']['sourceStart'], '-i', REPO / 'assets/media/music/faster-does-it.mp3',
    '-t', EDIT['frames'] / FPS, '-af',
    f'loudnorm=I=-18:TP=-2:LRA=9,afade=t=out:st={DURATION-1.4}:d=1.4',
    '-ar', '48000', PUBLIC / 'music.wav')
subprocess.run([sys.executable, str(ROOT / 'mix-audio.py')], check=True)
print('Prepared original footage, dialogue, fonts and ducked jazz for Remotion.')
