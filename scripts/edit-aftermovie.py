"""Render a source-timed picture and sound edit without retiming real voices."""
from pathlib import Path
import argparse
import json
import math
import random
import subprocess
import tempfile
import textwrap
import wave
from array import array
from PIL import Image, ImageDraw, ImageFont

W, H, RATE = 1280, 720, 48000
PURPLE, WHITE, LILAC, YELLOW = '#21162e', '#faf7ff', '#c4b1df', '#eced9b'


def ffmpeg(*args):
    subprocess.run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', *map(str, args)], check=True)


def probe(path):
    result = subprocess.run(['ffprobe', '-v', 'error', '-show_format', '-show_streams', '-of', 'json', str(path)], capture_output=True, text=True, check=True)
    return json.loads(result.stdout)


def font(size, bold=False):
    candidates = [f'/System/Library/Fonts/Supplemental/Arial{" Bold" if bold else ""}.ttf', f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf']
    return ImageFont.truetype(next(p for p in candidates if Path(p).exists()), size)


def lines(draw, value, width, size, bold=True):
    face = font(size, bold)
    result = []
    for paragraph in value.split('\n'):
        current = ''
        for word in paragraph.split():
            trial = f'{current} {word}'.strip()
            if current and draw.textlength(trial, font=face) > width:
                result.append(current)
                current = word
            else:
                current = trial
        if current:
            result.append(current)
    return '\n'.join(result), face


def typography(path, shot, index, count):
    portrait = shot.get('layout') == 'portrait'
    card = shot['kind'] == 'card'
    im = Image.new('RGBA', (W, H), PURPLE if card or portrait else (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    if portrait or card:
        x, width = (570, 640) if portrait else (74, 1128)
        draw.text((x, 65), shot.get('eyebrow', 'ETHEREUM FORWARD DEFENSE SUMMIT').upper(), font=font(18, True), fill=LILAC)
        title, face = lines(draw, shot.get('heading', ''), width, 80 if portrait else 100)
        draw.multiline_text((x, 205 if portrait else 222), title, font=face, fill=WHITE, spacing=9)
        subtitle, face = lines(draw, shot.get('subtitle', ''), width, 24, False)
        draw.multiline_text((x, 553), subtitle, font=face, fill=LILAC, spacing=6)
        draw.line((x, 636, x + width, 636), fill='#665477', width=2)
        draw.line((x, 636, x + width * (shot["at"] + shot["duration"]) / 60, 636), fill=YELLOW, width=5)
        if not shot.get('credit'):
            draw.text((x, 660), 'ETHEREUM. DEFENDED TOGETHER.', font=font(16), fill=LILAC)
        if portrait:
            im.paste((0, 0, 0, 0), (0, 0, 500, H))
    if shot.get('credit'):
        credit, face = lines(draw, shot['credit'], 1128, 16, False)
        draw.multiline_text((74, 660), credit, font=face, fill=LILAC, spacing=2)
    label = shot.get('label')
    if label:
        if index % 3 == 2 and not portrait and not card:
            title, face = lines(draw, label.upper(), 1050, 76)
            bounds = draw.multiline_textbbox((0, 0), title, font=face, spacing=6)
            x, y = (W - bounds[2]) / 2, (H - bounds[3]) / 2
            draw.multiline_text((x, y), title, font=face, fill=WHITE, stroke_width=2, stroke_fill='#21162e', spacing=6, align='center')
        else:
            face = font(17, True)
            width = min(1150, int(draw.textlength(label, font=face)) + 64)
            x, y = (38, 38) if index % 3 == 0 else (W-width-38, 631)
            draw.rounded_rectangle((x, y, x+width, y+51), radius=7, fill='#21162ef0', outline='#b99ed9', width=1)
            draw.ellipse((x+16, y+19, x+26, y+29), fill=YELLOW)
            draw.text((x+39, y+14), label, font=face, fill=WHITE)
    im.save(path)


def timecode(seconds):
    ms = round(seconds * 1000)
    return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02}.{ms%1000:03}'


def validate(edit, root):
    if edit.get('version') != 2 or edit.get('fps') != 25 or edit.get('duration') != 60:
        raise ValueError('Expected edit version 2, duration 60, fps 25.')
    position = 0
    cache = {}
    def source(item, duration):
        path = root / item['path']
        if path not in cache:
            cache[path] = probe(path)
        available = float(cache[path]['format']['duration'])
        start = item.get('start', 0)
        if start < 0 or start + duration > available + .045:
            raise ValueError(f'Source range {start} + {duration} exceeds {path} ({available}).')
    for shot in edit['visuals']:
        if abs(shot['at'] - position) > .001 or shot['duration'] <= 0:
            raise ValueError(f'Picture gap/overlap at {position}: {shot}')
        for value in (shot['at'], shot['duration']):
            if abs(value * 25 - round(value * 25)) > .001:
                raise ValueError(f'Picture boundary {value} is not on a 25fps frame.')
        if shot['kind'] == 'video':
            source(shot, shot['duration'])
        elif shot['kind'] == 'image':
            if not (root / shot['path']).is_file():
                raise ValueError(f'Missing image {shot["path"]}')
        elif shot['kind'] != 'card':
            raise ValueError(f'Unknown picture kind {shot["kind"]}')
        position += shot['duration']
    if abs(position - 60) > .001:
        raise ValueError(f'Picture ends at {position}, expected 60.')
    for clip in edit.get('dialogue', []):
        source(clip, clip['duration'])
        if clip['at'] < 0 or clip['at'] + clip['duration'] > 60.001:
            raise ValueError('Dialogue outside timeline.')
        for cue in clip.get('captions', []):
            if not 0 <= cue['start'] < cue['end'] <= clip['duration'] + .001:
                raise ValueError(f'Caption outside source clip: {cue}')
    if edit.get('music'):
        source(edit['music'], 60 * edit['music'].get('tempo', 1))
    for accent in edit.get('accents', []):
        if not 0 <= accent['at'] < 60 or accent['type'] not in ('click', 'shutter'):
            raise ValueError(f'Invalid accent {accent}')


def picture(edit, root, tmp):
    outputs = []
    for index, shot in enumerate(edit['visuals']):
        output = tmp / f'picture-{index:03}.mp4'
        overlay = tmp / f'type-{index:03}.png'
        typography(overlay, shot, index, len(edit['visuals']))
        frames = round(shot['duration'] * 25)
        inputs = []
        if shot['kind'] == 'card':
            inputs = ['-loop', '1', '-i', overlay]
            graph = f"[0:v]fps=25,zoompan=z='1+0.012*min(on/5,1)':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=1280x720:fps=25[v]"
        else:
            source = root / shot['path']
            inputs = (['-ss', shot.get('start', 0), '-i', source] if shot['kind'] == 'video' else ['-loop', '1', '-i', source])
            inputs += ['-loop', '1', '-i', overlay]
            if shot.get('layout') == 'portrait':
                graph = ('[0:v]fps=25,scale=500:720:force_original_aspect_ratio=increase,crop=500:720,setsar=1,eq=contrast=1.025:saturation=0.97[p];'
                         '[1:v][p]overlay=0:0:shortest=1[v]')
            else:
                zoom = max(1, min(1.15, shot.get('zoom', 1)))
                graph = ('[0:v]fps=25,scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,setsar=1,'
                         'colorlevels=rimin=0.055:gimin=0.055:bimin=0.055:rimax=0.90:gimax=0.90:bimax=0.90,eq=contrast=1.035:saturation=1.2,'
                         f"zoompan=z='1+{zoom-1}*on/{max(1,frames-1)}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=1280x720:fps=25[p];"
                         '[p][1:v]overlay=0:0:shortest=1[v]')
        graph += ';[v]scale=in_range=auto:out_range=tv,format=yuv420p[out]'
        ffmpeg(*inputs, '-filter_complex', graph, '-map', '[out]', '-an', '-frames:v', frames, '-r', 25,
               '-c:v', 'libx264', '-preset', 'fast', '-crf', 20, '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-colorspace', 'bt709',
               '-color_primaries', 'bt709', '-color_trc', 'bt709', '-video_track_timescale', 12800, output)
        outputs.append(output)
        print(f'Picture {index+1}/{len(edit["visuals"])}', flush=True)
    concat = tmp / 'picture.txt'
    concat.write_text(''.join(f"file '{p}'\n" for p in outputs))
    output = tmp / 'picture.mp4'
    ffmpeg('-f', 'concat', '-safe', 0, '-i', concat, '-c', 'copy', '-an', output)
    return output


def click(path, shutter=False):
    rng = random.Random(804 if shutter else 127)
    seconds = .095 if shutter else .045
    samples = array('h')
    for n in range(round(seconds * RATE)):
        t = n / RATE
        envelope = math.exp(-t * (90 if shutter else 155))
        noise = rng.uniform(-1, 1)
        signal = (noise * .68 + math.sin(2*math.pi*2200*t) * .32) * envelope
        if shutter and t > .032:
            signal += rng.uniform(-1, 1) * .45 * math.exp(-(t-.032)*140)
        value = int(max(-1, min(1, signal)) * 21000)
        samples.extend((value, value))
    with wave.open(str(path), 'wb') as wav:
        wav.setparams((2, 2, RATE, 0, 'NONE', 'not compressed'))
        wav.writeframes(samples.tobytes())


def sound(edit, root, tmp):
    voices = []
    for index, clip in enumerate(edit.get('dialogue', [])):
        path = tmp / f'voice-{index}.wav'
        seconds = clip['duration']
        ffmpeg('-ss', clip.get('start', 0), '-i', root / clip['path'], '-t', seconds, '-vn', '-af',
               f'highpass=f=70,acompressor=threshold=0.12:ratio=2:attack=10:release=100,loudnorm=I=-16:TP=-2:LRA=9,aresample=48000,afade=t=in:d=0.01,afade=t=out:st={max(0,seconds-.01)}:d=0.01',
               '-ar', RATE, '-ac', 2, '-c:a', 'pcm_s24le', path)
        voices.append(path)
    inputs = ['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo']
    filters = ['[0:a]atrim=duration=60,asetpts=PTS-STARTPTS[base]']
    voice_names = ['[base]']
    input_index = 1
    for index, (clip, path) in enumerate(zip(edit.get('dialogue', []), voices)):
        inputs += ['-i', path]
        filters.append(f'[{input_index}:a]asetpts=PTS-STARTPTS,adelay={round(clip["at"]*RATE)}S:all=1[v{index}]')
        voice_names.append(f'[v{index}]')
        input_index += 1
    filters.append(''.join(voice_names) + f'amix=inputs={len(voice_names)}:duration=first:normalize=0,asplit=2[voice][side]')
    mix_names = ['[voice]']
    music = edit.get('music')
    if music:
        inputs += ['-ss', music.get('start', 0), '-i', root / music['path']]
        filters.append(f'[{input_index}:a]asetpts=PTS-STARTPTS,aresample=48000,atempo={music.get('tempo',1)},atrim=duration=60,loudnorm=I=-19:TP=-3:LRA=9,aresample=48000,volume={music.get("volume",.22)},afade=t=in:d=0.04,afade=t=out:st=58.8:d=1.2[music]')
        filters.append('[music][side]sidechaincompress=threshold=0.08:ratio=4:attack=8:release=230[bed]')
        mix_names.append('[bed]')
        input_index += 1
    else:
        filters.append('[side]anullsink')
    for index, accent in enumerate(edit.get('accents', [])):
        path = tmp / f'accent-{index}.wav'
        click(path, accent['type'] == 'shutter')
        inputs += ['-i', path]
        filters.append(f'[{input_index}:a]volume={accent.get("gain",.4)},adelay={round(accent["at"]*RATE)}S:all=1[c{index}]')
        mix_names.append(f'[c{index}]')
        input_index += 1
    filters.append(''.join(mix_names) + f'amix=inputs={len(mix_names)}:duration=first:normalize=0,alimiter=limit=0.95:latency=1,atrim=duration=60[a]')
    output = tmp / 'mix.wav'
    ffmpeg(*inputs, '-filter_complex', ';'.join(filters), '-map', '[a]', '-t', 60, '-ar', RATE, '-ac', 2, '-c:a', 'pcm_s24le', output)
    return output


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument('--output', type=Path)
    args = parser.parse_args()
    root = args.root.resolve()
    edit = json.loads((root / 'media/aftermovie-edit.json').read_text())
    validate(edit, root)
    output = args.output or root / 'assets/media/aftermovie.mp4'
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='efds-rhythm-') as folder:
        tmp = Path(folder)
        video = picture(edit, root, tmp)
        audio = sound(edit, root, tmp)
        staged = output.with_name(output.stem + '.part.mp4')
        ffmpeg('-i', video, '-i', audio, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', RATE, '-ac', 2,
               '-t', 60, '-bsf:v', 'h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', staged)
        info = probe(staged)
        stream = next(s for s in info['streams'] if s['codec_type'] == 'video')
        if abs(float(info['format']['duration'])-60) > .04 or stream['avg_frame_rate'] != '25/1' or int(stream['nb_frames']) != 1500:
            raise RuntimeError(f'Output duration/frame validation failed: {stream}')
        staged.replace(output)
    cues = []
    for clip in edit.get('dialogue', []):
        for cue in clip.get('captions', []):
            cues.append((clip['at'] + cue['start'], clip['at'] + cue['end'], cue['text']))
    vtt = ['WEBVTT', '']
    for start, end, text in sorted(cues):
        vtt.extend([f'{timecode(start)} --> {timecode(end)}', '\n'.join(textwrap.wrap(text, 46)), ''])
    output.with_suffix('.vtt').write_text('\n'.join(vtt))
    print(f'Rendered {output}: 60 seconds / 1500 frames / real voices, continuous music, mechanical accents.')


if __name__ == '__main__':
    main()
