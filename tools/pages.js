const {chromium}=require('playwright');
const OUT='/tmp/dl-shots/';
(async()=>{
  const b=await chromium.launch();
  for (const [name,vp,loc] of [['d',{width:1440,height:900},'es-ES'],['m',{width:390,height:844},'fr-FR']]){
    const ctx=await b.newContext({viewport:vp,locale:loc});
    const p=await ctx.newPage(); const errs=[];p.on('pageerror',e=>errs.push(e.message));
    await p.route('https://i.ytimg.com/**',r=>r.fulfill({contentType:'image/jpeg',body:require('fs').readFileSync('/home/user/web-artista/docs/assets/img/og.jpg')}));
    for (const pg of ['visuals/','contact/','nope']){
      await p.goto('http://127.0.0.1:8765/'+pg); await p.waitForTimeout(2200);
      await p.screenshot({path:OUT+'p-'+name+'-'+pg.replace('/','')+'.png',fullPage:true});
    }
    if(name==='m'){await p.goto('http://127.0.0.1:8765/');await p.waitForTimeout(3000);await p.screenshot({path:OUT+'p-m-home-fr.png'});}
    console.log(name,errs);
  }
  await b.close();
})();
