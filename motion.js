const menu = document.querySelector('#menu');
const links = document.querySelector('#chapters');
function menuState(open) {
  menu.setAttribute('aria-expanded',open);
  links.classList.toggle('open',open);
}
menu.onclick = () => menuState(!links.classList.contains('open'));
links.onclick = () => menuState(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape') menuState(false)});
const targets = [...links.querySelectorAll('a')].map(a=>document.querySelector(a.hash));
function markSection(){
  const i=targets.findLastIndex(t=>t.getBoundingClientRect().top<125);
  [...links.children].forEach((a,j)=>a.classList.toggle('current',j===i));
}
addEventListener('scroll',markSection,{passive:true});
markSection();

const tokens=document.querySelector('#tokens');
const steps=[...document.querySelectorAll('.steps button')];
const play=document.querySelector('#play');
const captions=[
 'The frozen VLM processes the instruction and camera views. We extract hidden states before the first command token.',
 'The readout predicts a coarse prefix. These nine tokens already describe an executable trajectory.',
 'The refinement policy uses a point cloud to append local edits in orange. The original prefix stays unchanged.'
];
const textAt=(x,y,s,color='#352e2c',size=15)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}">${s}</text>`;
const rect=(x,y,w,h,color,r=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`;
const tiles=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const cell=(x,y,v,fill,ink)=>rect(x,y,32,27,fill)+textAt(x+8,y+19,v,ink,15);
const grid = tiles(9,i=>cell(i%3*36,Math.floor(i/3)*31,['P₁','P₂','P₃'][i%3],['#f9dcd5','#eaa399','#a23b30'][Math.floor(i/3)],i>5?'white':'#601e19'));
tokens.innerHTML=`<svg viewBox="0 0 468 330" role="img" aria-label="The original three rows of prefix tokens slide into the dashed frame. The policy adds two rows of edit tokens below.">
<defs><marker id="tip" orient="auto" markerWidth="6" markerHeight="6" refX="4.6" refY="3"><path d="M0 0L6 3L0 6" fill="#665958"/></marker></defs>
${textAt(8,23,'“Stack yellow on blue”','#312929',20)}
${rect(8,43,124,44,'#eee9fc',7)}${textAt(22,70,'Frozen VLM','#534382',17)}
<path d="M135 65H162 M316 65H347" stroke="#665958" stroke-width="1.7" marker-end="url(#tip)" fill="none"/>
${tiles(30,i=>rect(169+i%10*14.5,45+Math.floor(i/10)*14,12,12,['#ddd6ef','#a494cc','#806eb7','#c3b9e3'][(i*7+Math.floor(i/5))%4],2))}
${textAt(194,106,'Hidden states','#60575a',14)}
${rect(352,43,102,44,'#f9dcd5',7)}${textAt(370,70,'Readout','#922f26',17)}
<path d="M402 87V113H12V141" stroke="#665958" stroke-width="1.7" marker-end="url(#tip)" fill="none"/>

${textAt(22,137,'Coarse prefix','#922f26',15)}
<g id="prefix">
<g transform="translate(13 148)">${grid}</g>
<path d="M123 193H158" stroke="#665958" stroke-width="1.7" marker-end="url(#tip)" fill="none"/><path d="M307 193H336" stroke="#665958" stroke-width="1.7" marker-end="url(#tip)" fill="none"/>
</g>
<g id="policy-node">
${rect(164,163,138,60,'#ffead3',8)}${textAt(188,188,'Refinement','#8d4515',17)}${textAt(211,209,'policy','#8d4515',17)}
<path d="M233 265V230" stroke="#665958" stroke-width="1.7" marker-end="url(#tip)" fill="none"/>
${tiles(60,i=>`<circle cx="${189+(i*23%88)}" cy="${277+Math.cos(i*.4)*8+(i*9%11)}" r="2" fill="${['#748fb5','#477694','#d5a353'][i%3]}"/>`)}
${textAt(194,309,'Point cloud','#60575a',15)}
</g>
<g id="target">
${textAt(347,137,'Same prefix','#922f26',15)}
<rect x="344" y="143" width="114" height="99" rx="7" stroke="#a23b30" stroke-width="1.6" fill="none" stroke-dasharray="5 4"/>
</g>
<g id="edits">${tiles(6,i=>cell(349+i%3*36,254+Math.floor(i/3)*31,['φ₁','d¹','d²','φ₂','d¹','d²'][i],['#f5bf82','#ffe9c9','#ffce9b'][i%3],'#703c12'))}
${textAt(307,287,'Edits','#964214',14)}</g>
<g id="copy">${grid}</g></svg>`;
const get=id=>document.getElementById(id);
const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>clamp(n)**2*(3-2*clamp(n));
const shift=(id,x,y)=>get(id).setAttribute('transform',`translate(${x} ${y})`);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let preview=false, playing=!reduce, visible=false, clock=reduce?2.95:0, last=0, frame, stage=-1;
function paint(){
  const i=Math.floor(clock);
  if(i!==stage){
    stage=i;
    steps.forEach((button,j)=>button.setAttribute('aria-pressed',j===i));
    get('explain').textContent=captions[i];
    get('prefix').style.opacity=i>=1?1:0.15;

    get('target').style.opacity=i>=2?1:0.22;
  }
  const progress=ease((clock-2)/.46);
  get('copy').style.opacity=clock>=2?1:0;
  get('policy-node').style.opacity=i < 2 ? 0.22 : 1-.88*Math.sin(Math.PI*progress);
  shift('copy',13+336*progress,148-27*Math.sin(progress*Math.PI));
  get('edits').style.opacity=ease((clock-2.46)/.21);
}
function tick(now){
  if(last) clock=(clock+Math.min(80,now-last)/3550)%3;
  if(preview && clock>=preview){clock=preview;preview=false;sync();return;}
  last=now;
  paint();
  frame=requestAnimationFrame(tick);
}
function sync(){
  cancelAnimationFrame(frame); last=0;
  play.textContent=playing || preview?'Pause':'Play';
  play.setAttribute('aria-label',play.textContent+' animation');
  paint();
  if((playing || preview) && visible && !document.hidden)frame=requestAnimationFrame(tick);
}
steps.forEach((b,i)=>b.onclick=()=>{
  playing=false;
  preview=i===2 && !reduce ? 2.96 : false;
  clock=preview ? i : i+0.96;
  sync();
});
play.onclick=()=>{
  if(preview){preview=false;sync();return;}
  if(!playing && clock>=2.94)clock=0;
  playing=!playing;
  sync();
};
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(tokens);
document.addEventListener('visibilitychange',sync);
sync();
