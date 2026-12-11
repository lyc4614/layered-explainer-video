const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const puppeteer = require('puppeteer-core');

function findChrome() {
  const candidates = [process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'];
  const executable = candidates.find(p=>p && fs.existsSync(p));
  if (!executable) throw new Error('找不到浏览器，请设置 CHROME_PATH。');
  return executable;
}
async function main() {
  const args=process.argv.slice(2);
  const metricDemo=args[0]==='--metric-switch';
  if (metricDemo) args.shift();
  if (args.length>1) throw Error('用法：node render.cjs [--metric-switch] [配音文件]');
  const audio=args[0] && path.resolve(args[0]);
  if (audio && !fs.existsSync(audio)) throw new Error('找不到音频 '+audio);
  const dir = path.join(__dirname,'build');
  fs.mkdirSync(dir,{recursive:true});
  const target = path.join(dir,metricDemo?'metric-switch.mp4':'example.mp4');
  const partial = path.join(dir,'render-'+process.pid+'.mp4');
  const browser = await puppeteer.launch({executablePath:findChrome(),headless:true,pipe:true,
    args:['--allow-file-access-from-files','--hide-scrollbars','--disable-gpu']});
  let ff;
  try {
    const page = await browser.newPage();
    const url = pathToFileURL(path.join(__dirname,'index.html'));
    url.searchParams.set('export','1');
    if (metricDemo) url.searchParams.set('scene','metric-switch');
    await page.goto(url.href);
    const s = await page.evaluate(()=>window.SCENE);
    await page.setViewport({width:s.width,height:s.height,deviceScaleFactor:1});
    await page.evaluate(async()=>{await window.assetsReady;await new Promise(requestAnimationFrame);});
    const args=['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(s.fps),'-c:v','mjpeg','-i','pipe:0'];
    if (audio) args.push('-i',audio,'-map','0:v:0','-map','1:a:0','-af','apad','-c:a','aac','-b:a','160k');
    args.push('-t',String(s.duration),'-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart',partial);
    ff=spawn(process.env.FFMPEG || 'ffmpeg',args,{stdio:['pipe','ignore','inherit']});
    await once(ff,'spawn');
    const exit = once(ff,'close');
    ff.stdin.on('error',()=>{}); // The write callback reports FFmpeg closing its pipe.
    let jpeg, previous;
    const total = Math.ceil(s.duration*s.fps);
    const keys = await page.evaluate(({total, fps}) =>
      Array.from({length:total}, (_,i) => window.frameKey(i/fps)), {total, fps:s.fps});
    for (let i=0;i<total;i++) {
      const t=i/s.fps;
      const key=keys[i];
      if (key!==previous) {
        await page.evaluate(time=>window.renderFrame(time),t);
        jpeg=Buffer.from(await page.screenshot({type:'jpeg',quality:96}));
        previous=key;
      }
      await new Promise((resolve,reject)=>ff.stdin.write(jpeg,e=>e?reject(e):resolve()));
    }
    ff.stdin.end();
    const [code]=await exit;
    if (code!==0) throw new Error('FFmpeg 退出码 '+code);
    fs.renameSync(partial,target);
    console.log(target);
  } finally {
    if (ff && ff.exitCode===null) ff.kill();
    await browser.close();
    fs.rmSync(partial,{force:true});
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
