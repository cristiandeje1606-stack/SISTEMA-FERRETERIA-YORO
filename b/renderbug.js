// node renderbug.js full|iso a b out.mov
const {chromium}=require('playwright');const {spawn}=require('child_process');
(async()=>{const full=process.argv[2]==='full';const [a,b,out]=[+process.argv[3],+process.argv[4],process.argv[5]];const [W,H]=full?[1920,1080]:[1100,900];
 const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','png','-i','-','-c:v','png','-pix_fmt','rgba',out],{stdio:['pipe','inherit','inherit']});
 const br=await chromium.launch({args:['--allow-file-access-from-files']});const pg=await br.newPage({viewport:{width:W,height:H}});
 await pg.goto('file://'+process.cwd()+'/bug.html');await pg.waitForFunction('window.ready',null,{timeout:60000});
 for(let n=a;n<b;n++){await pg.evaluate(`renderBug(${n/30},${full})`);const buf=await pg.screenshot({type:'png',omitBackground:true});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(n%60==0)console.log(out,n)}
 await br.close();ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log('OK',out)})();
