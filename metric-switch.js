// A seekable SVG scene. Every position is in a 1920 × 1080 design space.
// The identity column is constructed once; each metric owns its marks and axis.
function createMetricSwitch(stage, before, spec) {
  const ns='http://www.w3.org/2000/svg';
  function node(parent, tag, attrs, content) {
    const el=document.createElementNS(ns,tag);
    for (const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);
    if (content!==undefined) el.textContent=content;
    parent.append(el);
    return el;
  }
  function label(parent,x,y,content,size,color='#f7f1df',align='start',weight=650) {
    return node(parent,'text',{x,y,fill:color,'font-size':size,'font-weight':weight,'text-anchor':align},content);
  }
  const {rows,from,to,switchAt}=spec;
  if (!Array.isArray(rows) || !rows.length || new Set(rows.map(r=>r.id)).size!==rows.length)
    throw Error('转场需要具有唯一 id 的行。');
  const exit=spec.exitDuration??0.42, enter=spec.enterDuration??0.54;
  if (![exit,enter].every(v=>Number.isFinite(v)&&v>0) || !Number.isFinite(switchAt)) throw Error('无效的转场时间。');
  for (const metric of [from,to]) {
    const [min,max]=metric.domain;
    if (![min,max].every(Number.isFinite) || min>=max || !['bar','point'].includes(metric.mark) ||
        (metric.mark==='bar' && min!==0)) throw Error('柱图需从零开始，点图需有效的递增刻度。');
    for (const row of rows) {
      const item=metric.values[row.id];
      if (!item || !Number.isFinite(item.at) || !Number.isFinite(item.value) || item.value<min || item.value>max)
        throw Error('缺少数值、语音时间或数值超出轴范围：'+row.id);
      if (metric===to && item.at<switchAt+exit) throw Error('请在新单位出现后揭示第二组数值：'+row.id);
    }
  }
  const svg=node(stage,'svg',{viewBox:'0 0 1920 1080',width:'100%',height:'100%',role:'group','aria-label':spec.title});
  svg.style.cssText='position:absolute;inset:0;font-family:Microsoft YaHei,PingFang SC,sans-serif';
  stage.insertBefore(svg,before);
  const callbacks=[],targets=[],boundaries=[];
  // Record intervals once so the movie encoder can reuse held frames.
  function ramp(at,duration) {
    boundaries.push([at,at+duration]);
    return t=>{const u=Math.max(0,Math.min(1,(t-at)/duration));return u*u*(3-2*u);};
  }
  function visible(el,a) {
    el.setAttribute('opacity',a);
    el.style.display=a>0?'':'none';
  }
  function reveal(el,at,duration=.32) {
    const phase=ramp(at,duration);
    callbacks.push(t=>visible(el,phase(t)));
  }
  const left=spec.plotLeft??595,right=1660;
  if (!(left>160 && left<right)) throw Error('plotLeft 应位于标签列与绘图区右边界之间。');
  const yFor=i=>rows.length===1?565:391+406*i/(rows.length-1);
  label(svg,128,154,spec.title,76);
  const ink='#f7f1df',muted='#bad0ce',grid='#5c827f';
  rows.forEach((row,i)=>{
    const el=label(svg,136,yFor(i)+17,row.label,spec.labelSize??53,ink);
    el.dataset.row=row.id;
    reveal(el,row.at??0);
    const next=to.values[row.id];
    targets.push({node:el,item:{name:row.label,sentence:row.sentence},at:row.at??0,
      after:{switchAt,at:next.focusAt??next.at,sentence:next.sentence}});
    node(svg,'line',{x1:left,y1:yFor(i),x2:right,y2:yFor(i),stroke:grid,'stroke-width':2,opacity:.42});
  });
  const leave=ramp(switchAt,exit),arrive=ramp(switchAt+exit,enter);
  for (const metric of [from,to]) {
    const incoming=metric===to, color=metric.color??(incoming?'#ffce79':'#88e1d3');
    const g=node(svg,'g',{'data-metric':incoming?'to':'from'});
    callbacks.push(t=>visible(g,incoming?arrive(t):1-leave(t)));
    const [min,max]=metric.domain;
    const project=v=>left+(v-min)*(right-left)/(max-min);
    node(g,'rect',{x:136,y:194,width:8,height:44,rx:4,fill:color});
    label(g,165,230,metric.label+'（'+metric.unit+'）',46,color);
    // Context is right-aligned and can be revealed piece by piece by the voice.
    const context=label(g,1776,229,'',36,muted,'end',550);
    for (const part of metric.context??[]) {
      const el=node(context,'tspan',{},part.text);
      boundaries.push([part.at,part.at]);
      callbacks.push(t=>{el.style.display=t>=part.at?'':'none';});
    }
    for (const value of metric.ticks) {
      const x=project(value);
      node(g,'path',{d:'M'+x+' 311 V865',stroke:grid,'stroke-opacity':.27,'stroke-width':2,'stroke-dasharray':'4 10'});
      label(g,x,296,value,31,muted,'middle');
    }
    rows.forEach((row,i)=>{
      const item=metric.values[row.id],y=yFor(i),end=project(item.value);
      if (Number.isFinite(item.focusAt)) {
        const guide=node(g,'rect',{x:109,y:y-28,width:6,height:48,rx:3,fill:color});
        const light=ramp(item.focusAt,.18),dim=ramp(item.at+.30,.45);
        callbacks.push(t=>visible(guide,light(t)*(1-dim(t))));
      }
      const mark=node(g,'g',{'data-value':row.id});
      const progress=ramp(item.at,.42);
      const bar=metric.mark==='bar'?node(mark,'rect',{x:left,y:y-9,height:18,rx:9,fill:color}):null;
      const point=node(mark,'circle',{cx:end,cy:y,r:12,fill:color});
      const number=label(mark,end+25,y+16,item.value,54,color);
      targets.push({node:number,item:{name:row.label+' '+item.value+' '+metric.unit,sentence:item.sentence},at:item.at});
      callbacks.push(t=>{
        const a=progress(t);
        visible(mark,a);
        if (bar) {bar.setAttribute('width',(end-left)*a);point.setAttribute('cx',left+(end-left)*a);}
        else point.setAttribute('r',8+4*a);
      });
      if (item.note?.length) {
        const text=label(g,left,y+75,'',35,muted,'start',520);
        item.note.forEach(part=>{
          const span=node(text,'tspan',{},part.text);
          reveal(span,part.at);
          targets.push({node:span,item:{name:part.text.trim(),sentence:part.sentence},at:part.at});
        });
      }
    });
  }
  const events=[...new Set(boundaries.flat())].sort((a,b)=>a-b);
  return {
    targets,
    render(t){for(const draw of callbacks) draw(t);},
    frameKey(t){
      if (boundaries.some(([a,b])=>a<=t && t<b)) return t;
      return 'hold'+events.filter(at=>at<=t).length;
    }
  };
}
