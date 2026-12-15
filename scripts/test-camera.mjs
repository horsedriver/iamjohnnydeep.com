import {spawn} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import http from 'node:http';
const server=http.createServer((req,res)=>{
 try {
 const path=new URL(req.url,'http://localhost').pathname;
 const file=join('out',decodeURIComponent(path.endsWith('/')?path+'index.html':path));
 const data=readFileSync(file);
 const type=file.endsWith('.mp3')?'audio/mpeg':file.endsWith('.jpg')?'image/jpeg':file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':file.endsWith('.html')?'text/html':'text/plain';
 const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
 if(range){const start=Number(range[1]),end=range[2]?Math.min(Number(range[2]),data.length-1):data.length-1;if(start>end){res.writeHead(416);res.end();return}res.writeHead(206,{'Content-Type':type,'Accept-Ranges':'bytes','Content-Range':'bytes '+start+'-'+end+'/'+data.length,'Content-Length':end-start+1});res.end(data.subarray(start,end+1));}
 else{res.writeHead(200,{'Content-Type':type,'Content-Length':data.length,'Accept-Ranges':'bytes'});res.end(data);}
 }catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const dir=mkdtempSync(join(tmpdir(),'jd-chrome-'));
const chrome=spawn(process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--disable-gpu','--no-first-run','--autoplay-policy=no-user-gesture-required','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ws;
try{
 let port;
 for(let i=0;i<60;i++){try{port=readFileSync(join(dir,'DevToolsActivePort'),'utf8').split('\n')[0];break}catch{await sleep(250)}}
 if(!port)throw Error('Chrome debug unavailable');
 const pages=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
 ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
 await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
 let id=0;const pending=new Map();
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id)}};
 const c=(method,params={})=>new Promise((r,j)=>{const n=++id;pending.set(n,m=>m.error?j(Error(JSON.stringify(m.error))):r(m.result));ws.send(JSON.stringify({id:n,method,params}));setTimeout(()=>{if(pending.delete(n))j(Error(method+' timeout'))},10000).unref()});
 const ev=async expression=>{const r=await c('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value};
 await c('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/music/'});
 await sleep(2500);

 const assert=(ok,label)=>{if(!ok)throw Error(label);console.log(label,'PASS')};
 const click=label=>ev('Array.from(document.querySelectorAll("button")).find(b=>b.textContent.trim()==='+JSON.stringify(label)+').click()');
 const wait=async expression=>{for(let i=0;i<60;i++){if(await ev(expression))return true;await sleep(200)}return false};
 const active='document.querySelector("video")?.srcObject?.getVideoTracks().some(t=>t.readyState==="live")';
 assert(await ev('!('+active+')'),'CAMERA_OFF_INITIAL');
 await click('Capture human / Open camera');
 assert(await wait(active),'SYNTHETIC_CAMERA_ACTIVE');
 assert(await ev('document.querySelector("video").srcObject.getAudioTracks().length===0'),'NO_AUDIO_TRACK');
 await click('Cancel camera');
 assert(await wait('!('+active+')'),'CANCEL_STOPS_CAMERA');
 await ev('navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException("Denied","NotAllowedError")}');
 assert(await wait('Array.from(document.querySelectorAll("button")).some(b=>b.textContent.trim()==="Capture human / Open camera"&&!b.disabled)'),'REOPEN_ENABLED');
 await click('Capture human / Open camera');
 const denied=await wait('Array.from(document.querySelectorAll("[role=status]")).some(el=>el.textContent.includes("permission denied"))');
 console.log('DENIAL_STATUS',await ev('Array.from(document.querySelectorAll("[role=status]")).map(el=>el.textContent)'));
 assert(denied,'DENIAL_HANDLED');
 await c('Page.reload');await sleep(2000);
 await click('Capture human / Open camera');
 assert(await wait('document.querySelector("video")?.videoWidth>0 && '+active),'CAPTURE_READY');
 await click('Take photo');
 assert(await wait('Array.from(document.images).some(im=>im.alt==='+JSON.stringify('Processed employee portrait')+')'),'PORTRAIT_CREATED');
 assert(await wait('!('+active+')'),'CAPTURE_STOPS_CAMERA');
 await ev('window.__download=null; HTMLAnchorElement.prototype.click=function(){window.__download={href:this.href,name:this.download}}');
 await click('Download ID card');
 assert(await wait('window.__download?.name==="care-employee-id.png" && window.__download.href.startsWith("data:image/png;base64,")'),'PNG_EXPORT');
 await click('Terminate session');
 assert(await wait('!Array.from(document.images).some(im=>im.alt==='+JSON.stringify('Processed employee portrait')+')'),'PORTRAIT_CLEARED');
 console.log('CAMERA_REGRESSION_PASS');
}finally{ws?.close();chrome.kill();server.close();await sleep(500);rmSync(dir,{recursive:true,force:true});}
