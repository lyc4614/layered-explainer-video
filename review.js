/* Frame rendering is deterministic. Only interactive playback reads the media clock. */
function setupReview({scene, render, targets, stage}) {
  const el = id => document.getElementById(id);
  const play = el('play'), seek = el('seek'), list = el('sentences');
  const status = el('status'), picker = el('audio-file'), choose = el('choose');
  const lines = scene.sentences ?? scene.captions ?? [];
  const media = document.createElement(scene.video ? 'video' : 'audio');
  media.preload = 'auto';
  media.playsInline = true;
  if (scene.video) stage.prepend(media);
  let source = scene.video || scene.narration || '';
  let objectURL, frameId, request = 0;
  let time = 0, epoch = 0, active = false, segment = null, sound = false;

  const fmt = t => Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0');
  const explain = () => source ? '点击画面中的名称或数字，回听对应的整句话。' : '载入与本镜头对齐的旁白，即可点击画面回听。';
  status.textContent = explain();
  choose.hidden = Boolean(scene.video);
  for (const [i, line] of lines.entries()) {
    list.add(new Option(fmt(line.start)+'　'+line.text, String(i)));
  }
  list.disabled = el('replay').disabled = el('loop').disabled = !lines.length;
  function paint(t) {
    time = Math.max(0, Math.min(scene.duration,t));
    render(time);
    if (!segment) {
      const index = lines.findIndex(l => l.start<=time && time<l.end);
      if (index>=0) list.selectedIndex=index;
    }
  }
  function stop() {
    active=false; request++;
    cancelAnimationFrame(frameId);
    media.pause();
    play.textContent = time>=scene.duration ? '重播' : '播放';
  }
  function seekMedia(t) {
    if (source) media.currentTime=Number.isFinite(media.duration) ? Math.min(t,media.duration) : t;
  }
  function start(at, line) {
    stop();
    segment=line;
    if (line) list.selectedIndex=lines.indexOf(line);
    paint(at);
    if (source && media.error) {status.textContent='无法读取媒体，请检查文件路径或重新选择文件。';return;}
    active=true;
    play.textContent='暂停';
    epoch=performance.now()-time*1000;
    sound=Boolean(source && !(Number.isFinite(media.duration) && at>=media.duration));
    if (sound) {
      // Setting currentTime before metadata also sets the initial seek position.
      media.currentTime=at;
      const ticket=request;
      media.play().catch(() => {
        if (ticket!==request) return;
        stop();
        status.textContent='音频暂未播放，请确认文件可用，然后点播放或回听本句。';
      });
    } else seekMedia(time);
    frameId=requestAnimationFrame(tick);
  }
  function tick(now) {
    if (!active) return;
    let t = sound ? media.currentTime : (now-epoch)/1000;
    // A short voice track can finish before the picture's reading hold.
    if (sound && media.ended) {
      t=media.duration; sound=false; epoch=now-t*1000;
    }
    const end=segment ? segment.end : scene.duration;
    if (t>=end-.001) {
      if (segment && el('loop').checked) {start(segment.start,segment);return;}
      stop();seekMedia(end);paint(end);
      play.textContent=time>=scene.duration?'重播':'播放';
      return;
    }
    paint(t);
    frameId=requestAnimationFrame(tick);
  }
  function hear(line) {
    if (!line) return;
    if (!source) {
      stop();segment=line;
      list.selectedIndex=lines.indexOf(line);
      status.textContent='请选择旁白文件，载入后点“回听本句”。';
      picker.click();return;
    }
    status.textContent='回听　'+line.text;
    start(line.start,line);
  }
  const byId=new Map(lines.filter(l=>l.id!==undefined).map(l=>[l.id,l]));
  function lineFor(at,id) {
    return id===undefined ? lines.find(l=>l.start<=at && at<l.end) : byId.get(id);
  }
  for (const {node,item,at,after} of targets) {
    const line=lineFor(at,item.sentence);
    const next=after && lineFor(after.at,after.sentence);
    const replayTarget=()=>hear(next && time>=after.switchAt ? next : line);
    if (!line || item.review===false) continue;
    node.tabIndex=0;
    node.setAttribute('role','button');
    node.setAttribute('aria-label','回听 '+item.name);
    node.setAttribute('title',next?'回听当前指标的旁白':'回听「'+line.text+'」');
    node.addEventListener('click',replayTarget);
    if (node.tagName!=='BUTTON') node.onkeydown=e=>{
      if (e.key==='Enter' || e.key===' ') {e.preventDefault();replayTarget();}
    };
  }
  choose.onclick=()=>picker.click();
  picker.onchange=()=>{
    const file=picker.files[0];if (!file) return;
    stop();segment=null;
    if (objectURL) URL.revokeObjectURL(objectURL);
    source=objectURL=URL.createObjectURL(file);
    media.src=source;picker.value='';
    status.textContent='已载入 '+file.name+'。点击名称、数字或“回听本句”。';
  };
  media.addEventListener('error',()=>{stop();status.textContent='无法读取媒体，请检查文件路径或重新选择文件。';});
  document.addEventListener('visibilitychange',()=>{if (document.hidden && active) stop();});
  if(source) media.src=source;
  el('replay').onclick=()=>hear(lines[list.selectedIndex]);
  list.onchange=()=>{stop();segment=lines[list.selectedIndex];paint(segment.start);seekMedia(time);};
  play.onclick=()=>{
    if (active) {stop();return;}
    status.textContent=explain();start(time>=scene.duration?0:time,null);
  };
  seek.oninput=()=>{
    const t=Number(seek.value);
    if (active) {start(t,null);return;}
    segment=null;status.textContent=explain();seekMedia(t);paint(t);
  };
  paint(0);
}
