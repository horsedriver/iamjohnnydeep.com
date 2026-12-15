"use client";
import { useRef, useState } from "react";

const tracks = [
  ["NO BRAKES, COFFEE BREAKS", "05:59", "The coffee break is a cosmic necessity."],
  ["PLEASE REMAIN PRODUCTIVE (DJ Edit v2)", "06:46", "Your time is mine."],
  ["UNPAID OVERTIME (DJ Edit v2)", "06:39", "Time is money. Your time. Our money."],
  ["YOUR PLANET HAS BEEN OUTSOURCED", "06:00", "A more affordable workforce has been identified."],
  ["THANK YOU FOR YOUR EXISTENCE", "06:00", "Good morning. Again."]
];
export default function EPPlayer() {
  const [index, setIndex] = useState(0);
  const [error, setError] = useState("");
  const audio = useRef<HTMLAudioElement>(null);
  const select = (n: number) => {
    const next = (n + tracks.length) % tracks.length;
    setIndex(next);
    setError("");
    if (audio.current) {
      audio.current.src = "/ep/ihr/" + (next + 1) + ".mp3";
      void audio.current.play().catch(() => setError("Press play to start listening."));
    }
  };
  return <section aria-label="Intergalactic Human Resources EP" className="panel p-5 md:p-8">
    <p className="eyebrow">Johnny Deep / 05 transmissions</p>
    <h2 className="mt-4 text-3xl font-black uppercase md:text-5xl">Intergalactic Human Resources</h2>
    <p className="mt-3 text-white/70">A cosmic corporate dystopia in five techno tracks.</p>
    <div className="mt-6 grid gap-6 md:grid-cols-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="aspect-square w-full object-cover" src={"/ep/ihr/" + (index + 1) + ".jpg"} alt={"Artwork for " + tracks[index][0]} width={1254} height={1254}/>
      <div className="min-w-0">
        <p className="mono text-[var(--acid)]">TRANSMISSION {index + 1} / 5</p>
        <h3 className="mt-3 text-2xl font-black">{tracks[index][0]}</h3>
        <p className="mt-3 text-white/70">{tracks[index][2]}</p>
        <audio ref={audio} className="mt-5 w-full" controls controlsList="nodownload" preload="none" src="/ep/ihr/1.mp3" onEnded={() => { if (index < tracks.length - 1) select(index + 1); }} onError={() => setError("Audio unavailable. Please try again.")}/>
        <p role="status" className="text-sm">{error}</p>
        <div className="mt-4 flex gap-3"><button className="btn btn-secondary" onClick={() => select(index - 1)}>Previous</button><button className="btn" onClick={() => select(index + 1)}>Next</button></div>
        <ol className="mt-6 grid gap-2">
          {tracks.map((track, i) => <li key={track[0]}><button aria-current={index === i ? "true" : undefined} onClick={() => select(i)} className={"w-full border p-3 text-left " + (index === i ? "border-[var(--acid)] text-[var(--acid)]" : "border-white/20")}><span className="mono text-xs">{String(i+1).padStart(2,"0")} / {track[1]}</span><span className="block font-bold">{track[0]}</span></button></li>)}
        </ol>
      </div>
    </div>
  </section>;
}
