const {chromium}=require('playwright');
const OUT='/tmp/dl-shots/';
const stub=`window.YT={Player:function(id,o){var el=document.getElementById(id);var d=document.createElement('div');d.id=id;d.style.cssText='position:absolute;inset:0;background:linear-gradient(135deg,#1d3b4a,#c0623a);display:grid;place-items:center;color:#fff;font:600 40px sans-serif';d.textContent='VIDEOCLIP (stub)';el.replaceWith(d);var st=-1;var self={playVideo(){st=1},pauseVideo(){},stopVideo(){},seekTo(){},mute(){},unMute(){},isMuted(){return false},getPlayerState(){return st},cueVideoById(){},setVolume(){}};setTimeout(()=>o.events.onReady({target:self}),50);return self}};setTimeout(()=>window.onYouTubeIframeAPIReady&&window.onYouTubeIframeAPIReady(),10);`;
(async()=>{
  const mode=process.argv[2]||'d';
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const vp=mode==='m'?{width:390,height:844}:{width:1440,height:900};
  const p=await b.newPage({viewport:vp,deviceScaleFactor:1,hasTouch:mode==='m',isMobile:mode==='m'});
  const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.route('https://www.youtube.com/iframe_api',r=>r.fulfill({contentType:'text/javascript',body:stub}));
  await p.goto('http://127.0.0.1:8765/');
  await p.waitForTimeout(4000);
  // virtual clock for the effect
  await p.evaluate(()=>{window.__vt=performance.now();const pn=performance.now.bind(performance);performance.now=()=>window.__vt;window.__q=[];window.requestAnimationFrame=cb=>{window.__q.push(cb);return window.__q.length};window.__step=dt=>{window.__vt+=dt;const q=window.__q;window.__q=[];q.forEach(cb=>cb(window.__vt));};});
  if(mode==='m') await p.tap('.part[data-track="I"]'); else await p.click('.part[data-track="I"]');
  await p.waitForFunction(()=>document.getElementById('fx').style.display==='block');
  const times=process.argv[3]?process.argv[3].split(',').map(Number):[0,0.6,1.2,1.6,2.0,2.4,2.8,3.2,3.6,4.0,4.5,5.2];
  let cur=0;
  for(const t of times){ await p.evaluate(dt=>window.__step(dt),(t-cur)*1000); cur=t; await p.screenshot({path:OUT+mode+'-f'+String(t).replace('.','_')+'.png'}); }
  console.log(errs.join('\n'));
  await b.close();
})();
