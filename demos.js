const clips = [...document.querySelectorAll('.clip video')];
const modal = document.querySelector('dialog');
const player = modal.querySelector('video');
const groups = ['demos','robolab'].map(id => {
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
      if (group.playing && !modal.open && !document.hidden) clip.play().catch(() => {});
      else clip.pause();
    }
  }
}
for (const clip of clips) {
  clip.parentElement.onclick = () => {
    document.querySelector('#task').textContent = clip.parentElement.dataset.title;
    modal.querySelector('small').textContent = clip.closest('#robolab')
      ? '4× speed · RoboLab · Franka' : '10× speed · xArm6';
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
