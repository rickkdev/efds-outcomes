import React from 'react';
import {AbsoluteFill, Audio, Composition, OffthreadVideo, Sequence, staticFile, useCurrentFrame, Freeze, interpolate, Easing, registerRoot} from 'remotion';
import './style.css';
import edit from '../media/aftermovie-edit.json';

const topics = [
  'Security Developer Tooling', 'OpSec & Human Security',
  'Smart Contract Security & Formal Verification', 'AI × Security',
  'Wallet & Transaction Security', 'Protocol & Infrastructure Security',
  'Future Threats', 'Bug Bounties in the Age of AI',
];
const cutsB = [65,72,79,85,93,105,112,118,125,132,138,144,151,157,165,171];
const clips = ['C7584','C0042','C7601','C7558','C7590','C7617','C0044','C7632','C7538','C0043','C7594','C0045','C7584','C7601','C0044'];
const ease = (frame, from, duration=7) => interpolate(frame,[from,from+duration],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.out(Easing.cubic)});
const source = name => staticFile(`${name}.mp4`);
function Window({name, x,y,w,h,open=0,focus=true,children,angle=0,z=1}) {
  const f=useCurrentFrame(); const t=ease(f,open,6);
  return <div className={`window ${focus?'focused':'inactive'}`} style={{left:x,top:y,width:w,height:h,zIndex:z,opacity:t,transform:`translateY(${(1-t)*28}px) scale(${.92+.08*t}) rotate(${angle}deg)`}}>
    <div className="titlebar"><div className="traffic"><i/><i/><i/></div><span>{name}</span><b>↗</b></div>
    <div className="window-content">{children}</div>
  </div>;
}
function Footage({clip,trim=2}) {
 return <OffthreadVideo muted src={source(clip)} trimBefore={Math.round(trim*30)} style={{width:'100%',height:'100%',objectFit:'cover',filter:'brightness(1.1) contrast(1.04) saturate(1.08)'}}/>;
}
function Words({at,children,className='',style={}}) {
 const f=useCurrentFrame(); const t=ease(f,at,7);
 return <div className={className} style={{opacity:t,transform:`translateY(${(1-t)*18}px)`,...style}}>{children}</div>;
}
function Desktop({variant,children}) {
 return <AbsoluteFill className="desktop"><div className="menubar"><b>⟠ efds<span>.</span></b><span>File</span><span>View</span><span>Window</span><div className="menu-right">Ethereum Forward Defense Summit</div></div>{children}<div className="film-credit">Faster Does It · Kevin MacLeod · incompetech.com · CC BY 4.0 · edited excerpt</div></AbsoluteFill>;
}
function Index({at,x,y,w}) {
 return <Words at={at} className="topic-index" style={{left:x,top:y,width:w}}><div className="index-heading">THE EIGHT TABLE TOPICS</div>{topics.map((topic,i)=><div className="topic" key={topic}><span>{String(i+1).padStart(2,'0')}</span><div>{topic}</div></div>)}</Words>;
}
function OpeningB() {
 const f=useCurrentFrame();const montage=f>=65&&f<171;const closing=f>=171;
 const current=Math.max(0,cutsB.findIndex((at,i)=>f>=at&&f<(cutsB[i+1]??171)));
 const slot=current%3;
 const pos=[{x:60,y:92,w:860,h:485},{x:254,y:122,w:920,h:500},{x:146,y:104,w:965,h:510}];
 return <Desktop variant="B">
   {!closing&&<Window name="the-room.mov" x={55} y={87} w={1170} h={567} open={0} focus={f<65} z={1}><Footage clip="C7548" trim={2}/></Window>}
   <div className="b-hero" style={{opacity:closing?0:1}}><Words at={13}>one room<span>.</span></Words><Words at={39}>eight tables<span>.</span></Words></div>
   {montage&&pos.map((p,s)=>{
     const recent=current-((current-s+3)%3);if(recent<0)return null;
     return <Window key={s} {...p} name={`${clips[recent%clips.length]}.mp4`} open={cutsB[s]} focus={slot===s} angle={s===0?-1.5:s===1?1.2:0} z={slot===s?8:3+s}>
       {cutsB.slice(0,-1).map((at,i)=>i%3===s&&i<=recent?<Sequence key={i} from={at} durationInFrames={(cutsB[i+3]??171)-at}><Footage clip={clips[i%clips.length]} trim={2+i%3}/></Sequence>:null)}
     </Window>;
   })}
   {closing&&<><Window name="discussions.mov" x={38} y={95} w={760} h={475} open={171} angle={-1} z={9}><Sequence from={171}><Footage clip="C0044" trim={2}/></Sequence></Window><Window name="eight-tables.txt" x={810} y={83} w={428} h={525} open={171} z={10}><Index at={171} x={20} y={16} w={385}/></Window></>}
   {f>=225&&f<317&&<Window name="michael-interview.mov" x={39} y={97} w={355} h={492} open={225} z={15}><Portrait dialogue={edit.dialogue.find(d=>d.id==='michael')} frame={f}/></Window>}

 </Desktop>;
}
function Portrait({dialogue,frame}) {
 const sourceFrame=Math.max(0,Math.min(dialogue.frames-1,frame-(dialogue.from)));
 return <Freeze frame={sourceFrame}><OffthreadVideo muted src={source(dialogue.id)} style={{width:'100%',height:'100%',objectFit:'cover'}}/></Freeze>;
}
function VoiceWindow({scene,frame}) {
 if(!scene.voiceId||frame<scene.voiceReveal||frame>=scene.voiceHide)return null;
 return <Window name={`${scene.voiceId}-interview.mov`} x={49} y={113} w={330} h={480} open={scene.voiceReveal-scene.from} z={8}><Portrait dialogue={edit.dialogue.find(d=>d.id===scene.voiceId)} frame={frame}/></Window>;
}
function InterviewScene({scene}) {
 const f=useCurrentFrame();const global=scene.from+f;
 const items=scene.dialogueIds.map(id=>edit.dialogue.find(d=>d.id===id));
 const d=items.find((x,i)=>global<(items[i+1]?.from??Infinity))??items[0];
 const takeOver=ease(f,scene.cutFrame-scene.from,7);
 return <Desktop>
   <Window name={`${scene.id==='together'?'summit-voice':d.speaker.toLowerCase().replaceAll(' ','-')}.mov`} x={42} y={83} w={416} h={545} open={0} angle={-1} focus={takeOver<.5} z={3}><Portrait dialogue={d} frame={global}/></Window>
   <Words at={scene.textAt} className="speaker-copy"><div className="section-label">{d.speaker} · {d.role}</div><h2>{scene.heading}</h2></Words>
   <Window name={scene.brollKind==='presentation'?'formal-verification.mov':'discussions.mov'} x={Math.round(493-448*takeOver)} y={Math.round(245-160*takeOver)} w={Math.round(733+457*takeOver)} h={Math.round(377+205*takeOver)} open={scene.brollAt} angle={takeOver*.4} focus={takeOver>=.5} z={5}>
     <Footage clip={scene.broll} trim={scene.sourceStart}/>
   </Window>
   <VoiceWindow scene={scene} frame={global}/>
 </Desktop>;
}
function ProposalScene({scene}) {
 const f=useCurrentFrame();
 return <Desktop>
   <Window name={`presentation-${scene.id}.mov`} x={36} y={113} w={822} h={486} open={0} angle={-.8} z={2}><OffthreadVideo muted src={source(`proposal-${scene.id}`)} style={{width:'100%',height:'100%',objectFit:'cover'}}/></Window>
   <Window name={`${scene.id}-proposal.txt`} x={789} y={88} w={450} h={504} open={0} z={4}>
     <div className="proposal-copy"><Words at={0} className="proposal-status">{scene.status}</Words><Words at={0} className="proposal-topic">{scene.topic}</Words><Words at={0}><h2>{scene.title}</h2></Words><Words at={scene.detailAt}><p>{scene.detail}</p></Words><Words at={scene.caveatAt} className="proposal-caveat">Discussed at the summit.<br/>Not a completed result.</Words><div className="proposal-source">{scene.sourceLabel}</div></div>
   </Window>
   <VoiceWindow scene={scene} frame={scene.from+f}/>

 </Desktop>;
}
function ClosingScene() {
 return <Desktop><Window name="the-room.mov" x={45} y={83} w={1190} h={547} open={0} z={1}><Footage clip="C7548" trim={7}/></Window><Words at={0} className="closing-lockup"><div>Ethereum</div><div>Forward Defense Summit</div><p>one room. eight tables. work to carry forward.</p></Words><div className="closing-license">Music · “Faster Does It” · Kevin MacLeod · incompetech.com<br/>CC BY 4.0 · creativecommons.org/licenses/by/4.0/ · edited excerpt</div></Desktop>;
}
function Captions() {
 const f=useCurrentFrame();const d=edit.dialogue.find(d=>f>=d.from&&f<d.from+d.frames);
 if(!d)return null;const t=f-d.from;const caption=d.captions.find(c=>t>=c.from&&t<c.to);
 if(!caption)return null;
 return <div className="caption-box"><span>{caption.text}</span></div>;
}
function VoiceLabel() {
 const f=useCurrentFrame();const d=edit.dialogue.find(d=>f>=d.from&&f<d.from+d.frames);
 if(!d)return null;
 return <div className="voice-label">{d.speaker} · {d.role}</div>;
}
function SceneContent({scene}) {
 return scene.kind==='opening'?<OpeningB/>:scene.kind==='interview'?<InterviewScene scene={scene}/>:scene.kind==='proposal'?<ProposalScene scene={scene}/>:<ClosingScene/>;
}
function SceneTransition({scene,previous}) {
 const f=useCurrentFrame();
 return <>{previous&&f<6&&<Freeze frame={previous.to-previous.from-1}><SceneContent scene={previous}/></Freeze>}<AbsoluteFill style={{opacity:previous?ease(f,0,6):1}}><SceneContent scene={scene}/></AbsoluteFill></>;
}
function Film() {
 return <AbsoluteFill style={{background:'#f7f6f9'}}><div className="film-canvas">
   {edit.scenes.map((s,i)=><Sequence key={s.from} from={s.from} durationInFrames={s.to-s.from}><SceneTransition scene={s} previous={edit.scenes[i-1]}/></Sequence>)}<VoiceLabel/><Captions/>
 </div><Audio src={staticFile('mix.wav')}/></AbsoluteFill>;
}
function Cover() {
 return <AbsoluteFill><div className="film-canvas"><Freeze frame={30}><Desktop>
   <Window name="one-room-eight-tables.mov" x={45} y={83} w={1190} h={547}><Footage clip="C7548" trim={2}/></Window>
   <div className="closing-lockup"><div>Ethereum</div><div>Forward Defense Summit</div><p>one room. eight tables. work to carry forward.</p></div>
   <div className="cover-label">THE AFTERMOVIE · {Math.floor(edit.frames / 30 / 60)}:{String(Math.round(edit.frames / 30) % 60).padStart(2,'0')}</div>
 </Desktop></Freeze></div></AbsoluteFill>;
}
const Root=()=> <><Composition id="SummitFilm" component={Film} fps={30} width={1920} height={1080} durationInFrames={edit.frames}/><Composition id="SummitCover" component={Cover} fps={30} width={1920} height={1080} durationInFrames={60}/></>;
registerRoot(Root);
