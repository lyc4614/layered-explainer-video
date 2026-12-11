/* Build a portable review page beside a rendered video. The video stays external. */
const fs = require('node:fs');
const path = require('node:path');
const [manifest, output] = process.argv.slice(2);
if (!manifest || !output) throw new Error('用法：node make-review.cjs 审片数据.json 审片.html');
const scene = JSON.parse(fs.readFileSync(manifest,'utf8').replace(/^\uFEFF/,''));
if (!scene.video || ![scene.width,scene.height,scene.duration].every(n=>Number.isFinite(n)&&n>0))
  throw new Error('请填写 video、画面尺寸和时长。');
if (!Array.isArray(scene.sentences) || !scene.sentences.length) throw new Error('请提供完整旁白句及其起止时间。');
function validSpan(start,end) {
  return Number.isFinite(start) && Number.isFinite(end) && 0<=start && start<end && end<=scene.duration+.001;
}
const ids=new Set();
for (const line of scene.sentences) {
  if (!line.text || !validSpan(line.start,line.end)) throw new Error('无效的旁白句：'+line.text);
  if (line.id!==undefined && ids.has(line.id)) throw new Error('重复的句子 ID：'+line.id);
  ids.add(line.id);
}
for (const item of scene.hotspots ?? []) {
  if (!item.name || !validSpan(item.at,item.end) || ![item.x,item.y,item.w,item.h].every(Number.isFinite) || item.w<=0 || item.h<=0)
    throw new Error('无效的回听区域：'+item.name);
  const linked=item.sentence===undefined ? scene.sentences.some(l=>l.start<=item.at && item.at<l.end) : ids.has(item.sentence);
  if (!linked) throw new Error('回听区域缺少对应句子：'+item.name);
}
const read = file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const scripts = {
  'example/scene.js':'window.SCENE='+JSON.stringify(scene).replace(/</g,'\\u003c')+';',
  'metric-switch.js':'',
  'example/metric-switch-scene.js':'',
  'review.js':read('review.js'),
  'player.js':read('player.js'),
};
const page=read('index.html').replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>'<script>'+scripts[name]+'</script>');
fs.writeFileSync(output,page);
console.log(path.resolve(output));
