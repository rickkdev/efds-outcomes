from pathlib import Path
import json,subprocess
root=Path(__file__).parent
edit=json.loads((root.parent/'media/aftermovie-edit.json').read_text());fps=edit['fps']
duration=edit['frames']/fps
inputs=['-i',str(root/'public/music.wav')]
for d in edit['dialogue']:inputs+=['-i',str(root/'public'/f"{d['id']}.wav")]
inputs+=['-i',str(root/'public/click.wav')]
filters=[]
for i,d in enumerate(edit['dialogue'],1):
 filters.append(f'[{i}:a]atrim=duration={d["frames"]/fps},asetpts=PTS-STARTPTS,adelay={d["from"]*1600}S:all=1[s{i}]')
filters.append(''.join(f'[s{i}]' for i in range(1,len(edit['dialogue'])+1))+f'amix=inputs={len(edit["dialogue"])}:normalize=0,apad,atrim=duration={duration},asplit=3[voice][side][only]')
# Envelope starts before each utterance; sidechain follows the actual speech signal.
ramps=[]
for d in edit['dialogue']:
 a=d['from']/fps;b=(d['from']+d['frames'])/fps
 ramps.append(f'if(lt(t,{a-.16}),1,if(lt(t,{a}),1-0.64*(t-{a-.16})/.16,if(lt(t,{b}),0.36,if(lt(t,{b+.24}),0.36+0.64*(t-{b})/.24,1))))')
expr='*'.join(ramps)
filters.append(f"[0:a]volume='{expr}':eval=frame[bed]")
filters.append('[bed][side]sidechaincompress=threshold=0.05:ratio=3:attack=10:release=200:makeup=1[ducked]')
clickInput=len(edit['dialogue'])+1
filters.append(f'[{clickInput}:a]asplit={len(edit["clicks"])}'+''.join(f'[c{i}]' for i in range(len(edit['clicks']))))
for i,at in enumerate(edit['clicks']):filters.append(f'[c{i}]volume={.17 if at<357 else .11},adelay={at*1600}S:all=1[k{i}]')
filters.append('[ducked][voice]'+''.join(f'[k{i}]' for i in range(len(edit['clicks'])))+f'amix=inputs={len(edit["clicks"])+2}:normalize=0,alimiter=limit=0.891:level=false,apad,atrim=duration={duration}[out]')
(root/'audio-filter.txt').write_text(';\n'.join(filters))
subprocess.run(['ffmpeg','-v','error','-y',*inputs,'-filter_complex_script',str(root/'audio-filter.txt'),'-map','[out]','-ar','48000','-ac','2',str(root/'public/mix.wav'),'-map','[only]','-ar','16000','-ac','1',str(root/'out/dialogue-only.wav')],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',str(root/'public/mix.wav'),'-ar','16000','-ac','1',str(root/'out/mix-transcribe.wav')],check=True)
print(f'Mixed {duration:g}s jazz, ten dialogue excerpts, sample-accurate delays, music envelope and sidechain ducking.')
