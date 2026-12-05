// node render3d.js a b out.mov  (servidor en :8765)
const {chromium}=require('playwright');const {spawn}=require('child_process');
(async()=>{const [a,b,out]=[+process.argv[2],+process.argv[3],process.argv[4]];
 const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','png','-i','-','-c:v','png','-pix_fmt','rgba',out],{stdio:['pipe','inherit','inherit']});
 const br=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const pg=await br.newPage({viewport:{width:1100,height:900}});
 const e=[];pg.on('pageerror',x=>e.push(String(x)));
 await pg.goto('http://localhost:8765/bug3d.html');await pg.waitForFunction('window.ready',null,{timeout:180000}).catch(x=>{console.log('ERR',e);process.exit(1)});
 for(let n=a;n<b;n++){await pg.evaluate(`render(${n/30})`);const buf=await pg.screenshot({type:'png',omitBackground:true});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(n%60==0)console.log(out,n)}
 await br.close();ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log('OK',out)})();
