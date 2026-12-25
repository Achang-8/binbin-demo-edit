import fs from 'node:fs';
import {execFileSync as run} from 'node:child_process';
const dest=process.argv[2],voice=fs.readFileSync('voice.txt','utf8').trim();
const {N,fps}=JSON.parse(fs.readFileSync('plan.json'));
function ff(...a){return run('ffmpeg',['-v','error',...a],{encoding:'utf8'})}
const info=JSON.parse(run('ffprobe',['-v','error','-select_streams','v:0','-show_streams','-of','json','picture.mp4'])).streams[0];
if(+info.nb_frames!==N||Math.abs(+info.duration-N/fps)>.02)throw Error('Check picture length');
if(!dest||fs.existsSync(dest))throw Error('Use a new output name');
if(!voice){ff('-n','-i','picture.mp4','-map','0:v:0','-an','-c','copy','-movflags','+faststart',dest);ff('-xerror','-i',dest,'-f','null','-');console.log('Silent decode OK',N,fps);process.exit(0)}
ff('-n','-i','picture.mp4','-i',voice,'-map','0:v:0','-map','1:a:0','-c','copy','-movflags','+faststart',dest);
ff('-xerror','-i',dest,'-f','null','-');
const md5=f=>ff('-i',f,'-map','0:a:0','-c','copy','-f','md5','-');
if(md5(voice)!==md5(dest))throw Error('Audio mismatch');
console.log('Decode and audio OK',N,fps,info.width,info.height);
