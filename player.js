const scene = window.SCENE;
// Normalize once so preview, scrubbing and export share the same time axis.
function onset(item, fallback) {
  if (item.cue === undefined) return fallback;
  const start = scene.cues?.[item.cue];
  if (!Number.isFinite(start)) throw new Error('找不到旁白时间点 '+item.cue);
  return start + (item.delay ?? 0);
}
const layers = scene.layers.map(l => ({...l, at:onset(l,l.at)}));
const captions = scene.captions.map(c => ({
  ...c, parts:c.parts?.map(part => ({...part, at:onset(part, c.start)})),
}));
function captionAt(t) {
  const c = captions.find(c => c.start <= t && t < c.end);
  if (!c) return '';
  return c.parts ? c.parts.filter(p => p.at <= t).map(p => p.text).join('') : c.text;
}
// Called for every frame in the exporter. A new spoken phrase can change the
// image even while every graphic is stationary.
window.frameKey = t => {
  if (layers.some(l => l.motion !== 'still' && l.at <= t && t < l.at + l.duration)) return 'moving:'+t;
  return JSON.stringify([layers.filter(l => l.at <= t).length, captionAt(t)]);
};
const stage = document.querySelector('#stage');
const viewport = document.querySelector('#viewport');
const caption = document.querySelector('#caption');
const play = document.querySelector('#play');
const seek = document.querySelector('#seek');
const clock = document.querySelector('#clock');
let time = 0;
let playing = false;
let epoch = 0;
let activeCaption;
if (new URLSearchParams(location.search).has('export')) document.body.classList.add('export');
document.title = scene.title;
stage.style.width = scene.width + 'px';
stage.style.height = scene.height + 'px';
const background = new Image();
background.src = scene.background;
stage.style.backgroundImage = 'url("' + scene.background + '")';
viewport.style.aspectRatio = scene.width + '/' + scene.height;
const images = layers.map(layer => {
  const img = new Image();
  img.src = layer.src;
  img.alt = layer.name;
  Object.assign(img.style, {left: layer.x+'px', top: layer.y+'px', width: layer.w+'px', height: layer.h+'px'});
  if (layer.motion === 'grow') img.style.transformOrigin = '50% 100%';
  stage.insertBefore(img, caption);
  return img;
});
function fit() {stage.style.transform = 'scale(' + viewport.clientWidth / scene.width + ')';}
new ResizeObserver(fit).observe(viewport);
fit();
seek.max = scene.duration;
function render(seconds, showCaptions = true) {
  time = Math.max(0, Math.min(scene.duration, seconds));
  layers.forEach((l,i) => {
    const img = images[i];
    const u = Math.min(1, Math.max(0, (time-l.at)/l.duration));
    img.hidden = time < l.at;
    const ease = (1-u)**3;
    let transform = 'none';
    if (l.motion === 'lift') transform = 'translateY('+(46*ease)+'px)';
    if (l.motion === 'grow') transform = 'scaleY('+(1-ease)+')';
    img.style.transform = transform;
    img.style.opacity = l.motion === 'still' ? 1 : Math.min(1,u*(l.motion==='fade'?1.7:4));
  });
  const cue = showCaptions ? captionAt(time) : '';
  if (cue !== activeCaption) {
    caption.replaceChildren();
    if (cue) {
      for (const part of cue.split(/(\d+(?:\.\d+)?(?:人|个|分|%)?)/g)) {
        if (!part) continue;
        if (/^\d/.test(part)) {const b=document.createElement('b');b.textContent=part;caption.append(b);}
        else caption.append(document.createTextNode(part));
      }
    }
    activeCaption = cue;
  }
  caption.hidden = !cue;
  seek.value = time;
  clock.value = time.toFixed(1)+' / '+scene.duration.toFixed(1)+' 秒';
}
function tick(now) {
  if (!playing) return;
  render((now-epoch)/1000);
  if (time >= scene.duration) {playing=false;play.textContent='重播';}
  else requestAnimationFrame(tick);
}
play.onclick = () => {
  if (playing) {playing=false;play.textContent='播放';return;}
  if (time >= scene.duration) render(0);
  epoch=performance.now()-time*1000;playing=true;play.textContent='暂停';
  requestAnimationFrame(tick);
};
seek.oninput = () => {render(Number(seek.value));epoch=performance.now()-time*1000;};
render(0);
window.renderFrame = render;
window.assetsReady = Promise.all([background,...images].map(im=>im.decode())).then(()=>document.fonts.ready);
