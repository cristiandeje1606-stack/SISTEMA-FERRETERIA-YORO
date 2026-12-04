// node render.js a b out.mp4
const {chromium}=require('playwright');const {spawn}=require('child_process');
(async()=>{const [a,b,out]=[+process.argv[2],+process.argv[3],process.argv[4]];
 const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-i','-','-c:v','libx264','-crf','16','-preset','fast','-pix_fmt','yuv420p',out],{stdio:['pipe','inherit','inherit']});
 const br=await chromium.launch({args:['--allow-file-access-from-files']});const pg=await br.newPage({viewport:{width:1920,height:1080}});
 await pg.goto('file://'+process.cwd()+'/cortina.html');await pg.waitForFunction('window.ready',null,{timeout:60000});
 for(let n=a;n<b;n++){await pg.evaluate(`render(${n/30})`);const buf=await pg.screenshot({type:'jpeg',quality:95});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(n%60==0)console.log(out,n)}
 await br.close();ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log('OK',out)})();
