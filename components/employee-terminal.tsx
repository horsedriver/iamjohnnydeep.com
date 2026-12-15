"use client";
import {useEffect,useRef,useState} from "react";
const jobs=["Senior Intergalactic Coffee Operator","Director of Unpaid Overtime","Human Resource #404","Chief Existential Compliance Officer"];
export default function EmployeeTerminal(){
 const video=useRef<HTMLVideoElement>(null);
 const stream=useRef<MediaStream|null>(null);
 const generation=useRef(0);
 const [active,setActive]=useState(false);
 const [busy,setBusy]=useState(false);
 const [photo,setPhoto]=useState("");
 const [job,setJob]=useState(jobs[0]);
 const [employee,setEmployee]=useState("000404");
 const [status,setStatus]=useState("Awaiting voluntary registration.");
 const stop=()=>{generation.current++;stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;if(video.current)video.current.srcObject=null;setActive(false);setBusy(false);};
 useEffect(()=>{const cleanup=()=>{generation.current++;stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;};window.addEventListener("pagehide",cleanup);return()=>{window.removeEventListener("pagehide",cleanup);cleanup();};},[]);
 async function camera(){
  stop();const token=generation.current;setBusy(true);
  try{
   if(!navigator.mediaDevices?.getUserMedia)throw Error("Camera unavailable");
   const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:{ideal:960},height:{ideal:960}},audio:false});
   if(token!==generation.current){s.getTracks().forEach(t=>t.stop());return;}
   stream.current=s;if(!video.current)throw Error("Preview unavailable");
   video.current.srcObject=s;await video.current.play();
   if(token!==generation.current)return;
   setActive(true);setStatus("Camera active. Capture when ready.");
  }catch{if(token===generation.current){stop();setStatus("Camera unavailable or permission denied. Choose a local photo instead.");}}
  finally{if(token===generation.current)setBusy(false);}
 }
 function processPhoto(source:CanvasImageSource,w:number,h:number){
  if(!w||!h)throw Error("Empty image");
  const c=document.createElement("canvas");c.width=480;c.height=560;
  const x=c.getContext("2d");if(!x)throw Error("Canvas unavailable");
  const scale=Math.max(c.width/w,c.height/h);
  x.drawImage(source,(c.width-w*scale)/2,(c.height-h*scale)/2,w*scale,h*scale);
  const pixels=x.getImageData(0,0,c.width,c.height);
  for(let i=0;i<pixels.data.length;i+=4){const v=.299*pixels.data[i]+.587*pixels.data[i+1]+.114*pixels.data[i+2];pixels.data[i]=v*.24;pixels.data[i+1]=Math.min(255,v*1.1+20);pixels.data[i+2]=v*.38;}
  x.putImageData(pixels,0,0);x.fillStyle="rgba(0,0,0,.18)";for(let y=0;y<c.height;y+=5)x.fillRect(0,y,c.width,1);
  setPhoto(c.toDataURL("image/png"));setStatus("Portrait processed locally. No upload performed.");
 }
 function capture(){try{const v=video.current;if(!v||v.readyState<2)throw Error("Not ready");processPhoto(v,v.videoWidth,v.videoHeight);stop();}catch{setStatus("Preview not ready. Try again.");}}
 async function upload(file?:File){
  if(!file)return;stop();const token=generation.current;
  if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>15*1024*1024){setStatus("Choose a JPEG, PNG or WebP under 15 MB.");return;}
  const url=URL.createObjectURL(file);
  try{const im=new Image();im.src=url;await im.decode();if(token===generation.current)processPhoto(im,im.naturalWidth,im.naturalHeight);}
  catch{if(token===generation.current)setStatus("Could not read the image.");}finally{URL.revokeObjectURL(url);}
 }
 function reassign(){setJob(jobs[(jobs.indexOf(job)+1)%jobs.length]);setEmployee(String(crypto.getRandomValues(new Uint32Array(1))[0]%1000000).padStart(6,"0"));}
 async function card(){
  const c=document.createElement("canvas");c.width=1200;c.height=760;const x=c.getContext("2d");if(!x)return;
  x.fillStyle="#080e09";x.fillRect(0,0,1200,760);x.strokeStyle="#00da00";x.lineWidth=4;x.strokeRect(24,24,1152,712);
  x.fillStyle="#00da00";x.font="bold 44px monospace";x.fillText("C.A.R.E. / EMPLOYEE ID",55,95);
  x.font="25px monospace";x.fillText("INTERGALACTIC HUMAN RESOURCES",55,145);
  x.strokeRect(55,185,350,410);
  if(photo){const im=new Image();im.src=photo;try{await im.decode();x.drawImage(im,55,185,350,410);}catch{setStatus("Unable to export portrait.");return;}}
  else{x.font="28px monospace";x.fillText("NO PORTRAIT",82,390);}
  x.font="28px monospace";x.fillText("EMPLOYEE #"+employee,450,235);
  x.fillStyle="white";x.font="bold 34px monospace";const words=job.split(" ");let line="",y=300;for(const word of words){if(x.measureText(line+" "+word).width>670){x.fillText(line,450,y);line=word;y+=44;}else line=(line+" "+word).trim();}x.fillText(line,450,y);
  x.fillStyle="#00da00";x.font="25px monospace";x.fillText("EXISTENCE: PROCESSED",450,455);x.fillText("VACATION: DENIED",450,500);x.fillText("SALARY: CLASSIFIED",450,545);
  x.font="22px monospace";x.fillText("JOHNNY DEEP / FICTIONAL CORPORATION",55,680);x.fillText("NOVELTY CARD / NOT AN OFFICIAL ID",55,710);
  const a=document.createElement("a");a.href=c.toDataURL("image/png");a.download="care-employee-id.png";a.click();
 }
 return <section className="panel p-6"><p className="eyebrow">06 / Employee registration terminal</p><p className="mt-3 text-xl font-bold">{job}</p><p className="mono mt-2 text-sm text-[var(--acid)]">EMPLOYEE #{employee}</p>
 <p className="mt-3 text-sm text-white/75">Optional portrait. Camera permission is voluntary. Photos stay in your browser; no microphone, uploads or facial analysis.</p>
 <video ref={video} muted playsInline className={active?"mt-4 max-h-80 w-full object-contain":"hidden"} aria-label="Local camera preview"/>
 {/* eslint-disable-next-line @next/next/no-img-element */}
 {photo&&<img src={photo} alt="Processed employee portrait" width={480} height={560} className="mt-4 max-h-80 w-auto max-w-full"/>}
 <div className="mt-4 flex flex-wrap gap-3">
 <button className="btn btn-secondary" disabled={active||busy} onClick={camera}>Capture human / Open camera</button>
 {active&&<button className="btn" onClick={capture}>Take photo</button>}
 {(active||busy)&&<button className="btn btn-secondary" onClick={stop}>Cancel camera</button>}
 <label className="btn btn-secondary cursor-pointer">Upload human<input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value="";void upload(f);}}/></label>
 <button className="btn btn-secondary" onClick={reassign}>Reassign position</button><button className="btn" onClick={card}>Download ID card</button>
 <button className="btn btn-secondary" onClick={()=>{stop();setPhoto("");setStatus("Session ended. Portrait cleared.");}}>Terminate session</button>
 </div><p role="status" className="mt-3 text-sm text-white/70">{status}</p></section>;
}
