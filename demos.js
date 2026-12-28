let simVisible=false;
const clips = [...document.querySelectorAll('.clip video')];
const modal = document.querySelector('dialog');
const player = modal.querySelector('video');
const groups = ['robolab'].map(id => {
  const root = document.getElementById(id);
  const group = {
    clips: root.querySelectorAll('.clip video'),
    toggle: root.querySelector('.bar button'),
    playing: !matchMedia('(prefers-reduced-motion: reduce)').matches
  };
  group.toggle.onclick = () => { group.playing = !group.playing; update(); };
  return group;
});
function update() {
  for (const group of groups) {
    group.toggle.textContent = group.playing ? 'Pause all' : 'Play all';
    for (const clip of group.clips) {
      if (simVisible && group.playing && !modal.open && !document.hidden) clip.play().catch(() => {});
      else clip.pause();
    }
  }
}
for (const clip of clips) {
  clip.parentElement.onclick = () => {
    document.querySelector('#task').textContent = clip.parentElement.dataset.title;

    player.poster = clip.poster;
    player.src = clip.src;
    modal.showModal();
    update();
    player.play().catch(() => {});
  };
}
document.querySelector('#close').onclick = () => modal.close();
modal.onclose = () => { player.pause(); update(); };
modal.onclick = event => {
  const box = modal.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) modal.close();
};
document.addEventListener('visibilitychange', update);
update();

new IntersectionObserver(([entry])=>{
  simVisible=entry.isIntersecting;
  update();
}).observe(document.querySelector('#robolab'));

const runs=[
 [61,'Block stacking','Stack the yellow block on the blue block.',[[18,'Approach the blocks'],[51,'Lift the yellow block'],[93,'Lower and release']]],
 [63,'Bowl nesting','Place the pink bowl inside the blue bowl.',[[34,'Approach the pink bowl'],[55,'Grasp the rim'],[81,'Align the two bowls']]],
 [53,'Food sorting','Put all the food on the plate.',[[100,'Pick up the first item'],[145,'Place it on the plate'],[220,'Return for the second item'],[263,'Complete the transfer']]],
 [57,'Block in bowl','Place the blue block in the pink bowl among distractors.',[[27,'Approach the blue block'],[55,'Grasp and lift'],[85,'Release over the bowl']]],
 [66,'Moving bowl','Watch how the arm adjusts as a person moves the objects during the task.',[[17,'The layout changes'],[63,'Lift the block'],[88,'The bowl moves again'],[144,'Return to the new location']]]
];
const film=document.querySelector('#run');
const strip=document.querySelector('.thumbs');
const moments=document.querySelector('#moments');
const rates=document.querySelectorAll('.rates button');
const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
let speed=10;
function choose(i,autoplay=true){
  const [id,title,description,marks]=runs[i];
  document.querySelector('#run-title').textContent=title;
  document.querySelector('#instruction').textContent=description;
  Array.from(strip.children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  moments.replaceChildren();
  for(const [time,label] of marks){
    const btn=document.createElement('button');
    btn.innerHTML='<b>'+stamp(time)+'</b>'+label;
    btn.dataset.time=time;
    btn.onclick=()=>{film.currentTime=time;film.play().catch(()=>{});};
    moments.append(btn);
  }
  film.poster='assets/'+id+'.jpg';
  film.src='assets/'+id+'.mp4';
  film.defaultPlaybackRate=film.playbackRate=speed;
  if(autoplay) film.play().catch(()=>{});
}
runs.forEach(([id,title],i)=>{
  const button=document.createElement('button');
  button.innerHTML='<img alt="" src="assets/'+id+'.jpg">'+title;
  button.onclick=()=>choose(i);
  strip.append(button);
});
rates.forEach(b=>b.onclick=()=>{
  speed=parseInt(b.textContent,10);
  film.defaultPlaybackRate=film.playbackRate=speed;
  rates.forEach(el=>el.setAttribute('aria-pressed',el===b));
});
film.ontimeupdate=()=>{
  document.querySelector('#elapsed').textContent=stamp(film.currentTime)+(film.duration?' / '+stamp(film.duration):'');
  const active=[...moments.children].filter(b=>Number(b.dataset.time)<=film.currentTime).pop();
  for(const btn of moments.children)btn.classList.toggle('is-active',btn===active);
};
choose(0,false);
let started=false;
new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)film.pause();
  else if(!started&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    started=true;
    film.play().catch(()=>{});
  }
},{threshold:.25}).observe(film);
