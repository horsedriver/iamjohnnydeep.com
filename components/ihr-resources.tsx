"use client";
import {useState} from "react";
import EmployeeTerminal from "./employee-terminal";
const titles=["No Brakes, Coffee Breaks","Please Remain Productive","Unpaid Overtime","Your Planet Has Been Outsourced","Thank You for Your Existence"];
const notes=["Your break has been scheduled for a future that no longer exists.","Creativity is encouraged, provided it meets quarterly expectations.","The company appreciates your sacrifice. Appreciation is not compensation.","Your civilization has been transferred to an external provider.","Your humanity has been noted. No further action is required."];
const base="/ep/ihr/resources/";
export default function IHRResources(){
 const [animate,setAnimate]=useState(false);
 return <div className="grid gap-5">
 <section className="panel p-6"><p className="eyebrow">01 / Mission brief</p><h2 className="mt-4 text-3xl font-black">Humanity is a temporary position.</h2><p className="mt-4 leading-7 text-white/75">Welcome to C.A.R.E., where emotions are measurable, existence is billable and the universe has been outsourced. Five electronic transmissions from a fictional corporate dystopia. Your shift is over. Your transmission begins now.</p></section>
 <section className="panel p-6"><p className="eyebrow">02 / Transmission notes</p>{titles.map((t,i)=><details key={t} className="mt-3 border border-white/20 p-3"><summary className="cursor-pointer font-bold">{String(i+1).padStart(2,"0")} / {t}</summary><p className="mt-3 text-white/75">{notes[i]}</p></details>)}</section>
 <section className="panel p-6"><p className="eyebrow">03 / Classified visual archive</p><div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">{titles.map((t,i)=><a key={t} href={"/ep/ihr/"+(i+1)+".jpg"} target="_blank" rel="noreferrer" className="block">
 {/* eslint-disable-next-line @next/next/no-img-element */}
 <img src={"/ep/ihr/"+(i+1)+".jpg"} alt={t} width={1254} height={1254} loading="lazy" className="w-full"/><p className="mt-2 text-xs">{t}</p></a>)}</div></section>
 <section className="panel p-6"><p className="eyebrow">04 / Corporate transmission</p><button className="btn mt-4" onClick={()=>setAnimate(!animate)}>{animate?"Stop animation":"Start animation"}</button>{animate?(
 /* eslint-disable-next-line @next/next/no-img-element */
 <img className="mt-4 w-full" src={base+"corporate-transmission.gif"} alt="Animated fictional corporate terminal" width={640} height={360}/>):null}</section>
 <section className="panel p-6"><p className="eyebrow">05 / Employee resources</p><div className="mt-4 grid gap-3">{[["employee-handbook.pdf","Digital employee handbook / PDF"],["visual-kit.zip","Artwork, wallpapers and press kit / ZIP"],["corporate-transmission.gif","Corporate transmission / GIF"]].map(([file,label])=><a key={file} className="btn btn-secondary" href={base+file} download>{label}</a>)}</div></section>
 <EmployeeTerminal />
 </div>;
}
