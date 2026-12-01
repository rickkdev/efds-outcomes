"""Embed the Remotion cover without re-encoding the film's picture or sound."""
from pathlib import Path
import argparse
import subprocess

parser = argparse.ArgumentParser()
parser.add_argument('picture', type=Path)
parser.add_argument('cover', type=Path)
parser.add_argument('output', type=Path)
args = parser.parse_args()
temporary = args.output.with_suffix('.packaged.mp4')
subprocess.run([
    'ffmpeg', '-v', 'error', '-y', '-i', str(args.picture), '-i', str(args.cover),
    '-map', '0:v:0', '-map', '0:a:0', '-map', '1:v:0', '-c', 'copy',
    '-disposition:v:1', 'attached_pic', '-metadata:s:v:1', 'title=Cover',
    '-metadata:s:v:1', 'comment=Cover (front)', '-movflags', '+faststart',
    str(temporary),
], check=True)
temporary.replace(args.output)
