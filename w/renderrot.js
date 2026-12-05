// node renderrot.js "query" frames out.mov
const {chromium}=require('playwright');const {spawn}=require('child_process');
(async()=>{const [q,N,out]=[process.argv[2],+process.argv[3],process.argv[4]];
 const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','png','-i','-','-c:v','png','-pix_fmt','rgba',out],{stdio:['pipe','inherit','inherit']});
 const br=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const pg=await br.newPage({viewport:{width:1920,height:1080}});
 await pg.goto('http://localhost:8765/rotulo.html?'+q);await pg.waitForFunction('window.ready',null,{timeout:180000});
 for(let n=0;n<N;n++){await pg.evaluate(`render(${n/30})`);const buf=await pg.screenshot({type:'png',omitBackground:true});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r))}
 await br.close();ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log('OK',out)})();
