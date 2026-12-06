"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildRun, creditFor, despiteList, LADDER, MAX_INPUT, superOver, type Run, type Step } from "@/engine/run";
import { Antenna, Doily, Vase } from "./SetPieces";
import ShareBar from "./ShareBar";
import { useBeeper } from "./useBeeper";

type Phase = "off" | "poweron" | "ident" | "running" | "won" | "lost";

const MINUTE = 60_000;
const IDENT_MS = 2200;
const POWER_MS = 700;
const HIT_PAUSE = 1400; // let the 7 sit on screen before the meme takes over

const TICKER = [
  "अगला कार्यक्रम: चित्रहार (Logarithms special)",
  "Krishi Darshan: how to grow a 7 from a single seed",
  "Weather: humid with a chance of factorials",
  "Tomorrow at 9: a documentary on the number 7, in seven parts",
  "Please do not adjust your set. The maths is supposed to look like this.",
];

const TIER_NAMES: Record<string, string> = { A: "अक्षर · Text", B: "अंक · Numbers", C: "घात · Powers & logs", D: "कलन · Calculus", E: "पहेली · Famous problems" };

const pad2 = (n: number) => String(n).padStart(2, "0");
const clock = (ms: number) => `${Math.floor(ms / 60000)}:${pad2(Math.floor((ms % 60000) / 1000))}`;
const mark = (s: Step) => (s.outcome === "hit" ? "✓" : s.outcome === "close" ? "≈" : "✗");

export default function Thaladarshan({ initial }: { initial: string }) {
  const [text, setText] = useState(initial);
  // A shared link (?q=…) arrives with its run ready and the set already powering on.
  const [run, setRun] = useState<Run | null>(() => (initial ? buildRun(initial) : null));
  const [phase, setPhase] = useState<Phase>(() => (initial ? "poweron" : "off"));
  const [t, setT] = useState(0); // ms into the minute
  const [showWorking, setShowWorking] = useState(false);
  const [sound, setSound] = useState(false);
  const [knob, setKnob] = useState({ ch: 0, vol: 0 });
  const logRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const beep = useBeeper(sound);

  const per = run ? Math.min(MINUTE / Math.max(run.planned, 1), 3500) : 3000; // ~3s a method, never slower
  const idx = run ? Math.min(Math.floor(t / per), run.steps.length - 1) : -1;
  const frac = run ? Math.min((t - idx * per) / per, 1) : 0;

  const clearTimers = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  const start = useCallback(
    (value: string) => {
      const r = buildRun(value);
      if (!r.input) return;
      clearTimers();
      setRun(r);
      setT(0);
      setShowWorking(false);
      setPhase("poweron");
      const url = new URL(window.location.href);
      url.searchParams.set("q", r.input);
      window.history.replaceState(null, "", url);
      later(() => setPhase("ident"), POWER_MS);
      later(() => setPhase("running"), POWER_MS + IDENT_MS);
    },
     
    [],
  );

  // A shared link plays straight away.
  useEffect(() => {
    if (!initial) return;
    later(() => setPhase("ident"), POWER_MS);
    later(() => setPhase("running"), POWER_MS + IDENT_MS);
    return clearTimers;
     
  }, [initial]);

  // The minute: one clock drives every step.
  useEffect(() => {
    if (phase !== "running" || !run) return;
    const end = run.superOver ? run.steps.length * per : run.won ? (run.steps.length - 1) * per + per * 0.75 : run.steps.length * per;
    const began = performance.now() - t;
    let raf = 0;
    const tick = () => {
      const now = Math.min(performance.now() - began, end);
      setT(now);
      if (now >= end) {
        if (run.won) later(() => setPhase("won"), run.superOver ? 600 : HIT_PAUSE);
        else setPhase("lost");
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, run]);

  // Sounds and scrolling follow the current step.
  const lastBeep = useRef(-1);
  useEffect(() => {
    if (phase !== "running" || !run || idx < 0) return;
    if (frac > 0.7 && lastBeep.current !== idx) {
      lastBeep.current = idx;
      const s = run.steps[idx];
      beep(s.outcome === "hit" ? "hit" : s.outcome === "close" ? "close" : "tick");
    }
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [idx, frac, phase, run, beep]);
  useEffect(() => {
    if (phase === "lost") beep("tone");
    if (phase === "poweron") lastBeep.current = -1;
  }, [phase, beep]);

  // "Keep going": play every remaining method on the same number, faster, then give the verdict.
  const keepGoing = () => {
    if (!run) return;
    const ext = superOver(run);
    const fast = Math.min(MINUTE / Math.max(ext.planned, 1), 3500);
    clearTimers();
    setShowWorking(false);
    setRun(ext);
    setT(ext.superOver!.from * fast);
    setPhase("running");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const skip = () => {
    if (!run) return;
    clearTimers();
    setT(run.steps.length * per);
    setPhase(run.won ? "won" : "lost");
  };

  const current = run && idx >= 0 ? run.steps[idx] : null;
  const insetSrc = run?.inset.length ? run.inset[Math.floor(Math.max(idx, 0) / 4) % run.inset.length] : "";
  const staticOn = phase === "running" && current?.outcome === "close" && frac > 0.55;
  const elapsed =
    phase === "lost" ? (run?.superOver ? run.steps.length * per : MINUTE)
    : phase === "won" && run ? (run.superOver ? run.steps.length * per : (run.steps.length - 1) * per + per * 0.75)
    : t;
  const inSuperOver = !!run?.superOver && (phase !== "running" || idx >= run.superOver.from);
  const hitIndex = run?.hit ? run.steps.indexOf(run.hit) + 1 : 0;

  const visible = useMemo(() => {
    if (!run) return [];
    if (phase === "won" || phase === "lost") return run.steps.map((s) => ({ s, chars: Infinity, done: true }));
    if (phase !== "running") return [];
    return run.steps.slice(0, idx + 1).map((s, i) => {
      if (i < idx) return { s, chars: Infinity, done: true };
      return { s, chars: Math.floor((frac / 0.65) * s.lines.join("").length), done: frac > 0.7 };
    });
  }, [run, phase, idx, frac]);

  const onScreen = phase !== "off";
  const tickerText = useMemo(() => {
    const done = visible.filter((v) => v.done).map((v) => `${v.s.name}: ${v.s.shown}`);
    return [...TICKER, ...done].join("   •   ");
  }, [visible]);

  return (
    <main className="room">
      <p className="wall-note" aria-hidden>
        <span lang="hi">दूरदर्शन नहीं,</span> थलादर्शन
      </p>

      <section className="tv-wrap" aria-label="Thaladarshan television">
        <Antenna wobble={staticOn} />
        <div className="on-top">
          <Doily />
          <Vase />
        </div>

        <div className="set">
          <div className="bezel">
            <div className={`screen ${onScreen ? "is-on" : "is-off"} ${phase === "poweron" ? "powering" : ""} ${staticOn ? "static" : ""}`}>
              {phase === "off" && <div className="off-glass" />}

              {phase === "ident" && (
                <div className="ident">
                  <div className="ident-mark" aria-hidden>थ</div>
                  <div className="ident-name" lang="hi">थलादर्शन</div>
                  <div className="ident-sub">प्रस्तुत करता है · presents</div>
                  <div className="ident-sub" lang="hi">कठिन से सरल तक · from hard maths to simple</div>
                  <div className="ident-q">
                    क्या <b>“{run?.input}”</b> थला है?
                  </div>
                </div>
              )}

              {(phase === "running" || ((phase === "won" || phase === "lost") && showWorking)) && run && (
                <div className="bulletin">
                  <header className="strap">
                    <span className="strap-logo" lang="hi">थलादर्शन समाचार</span>
                    <span className="strap-q">Is “{run.input}” Thala?</span>
                    {inSuperOver && <span className="strap-so">सुपर ओवर · SUPER OVER</span>}
                    <span className="strap-clock">{clock(elapsed)}</span>
                  </header>
                  <div className="bulletin-body">
                    <div className="log" ref={logRef} aria-live="polite">
                      <article className="entry origin">
                        <div className="entry-head">
                          <span className="entry-n">00</span>
                          <span className="entry-name">Turn the input into one number</span>
                          <span className="entry-res">= {run.N.toLocaleString("en-IN")}</span>
                        </div>
                        {run.origin.map((l, i) => <div key={i} className="entry-line">{l}</div>)}
                      </article>
                      {visible.map(({ s, chars, done }, i) => {
                        let left = chars;
                        return (
                          <div key={s.id} className="entry-wrap">
                          {run.superOver && i === run.superOver.from && (
                            <div className="so-divider">
                              सुपर ओवर · SUPER OVER: all {run.superOver.total - run.superOver.from} remaining methods on {run.N.toLocaleString("en-IN")}
                            </div>
                          )}
                          <article className={`entry ${done ? s.outcome : "working"}`} title={s.about}>
                            <div className="entry-head">
                              <span className="entry-n">{pad2(i + 1)}</span>
                              <span className="entry-tier">{s.tier}</span>
                              <span className="entry-name">{s.name}</span>
                              {done && <span className="entry-res">= {s.shown} <i>{mark(s)}</i></span>}
                            </div>
                            {s.lines.map((line, j) => {
                              const show = line.slice(0, Math.max(0, left));
                              left -= line.length;
                              return show ? <div key={j} className="entry-line">{show}</div> : null;
                            })}
                            {done && s.outcome === "close" && <div className="entry-note">Umpire’s call. Close is not 7.</div>}
                          </article>
                          </div>
                        );
                      })}
                    </div>
                    <aside className="panel">
                      <div className="panel-box">
                        <span className="panel-label" lang="hi">अभी · NOW</span>
                        <span className={`panel-big ${current?.outcome ?? ""}`}>{current && visible[idx]?.done ? current.shown : "…"}</span>
                      </div>
                      <div className="panel-box">
                        <span className="panel-label" lang="hi">लक्ष्य · TARGET</span>
                        <span className="panel-big target">7</span>
                      </div>
                      <div className="panel-box">
                        <span className="panel-label" lang="hi">विधि · METHOD</span>
                        <span className="panel-mid">{Math.max(idx + 1, 0)} / {run.planned}</span>
                      </div>
                      {run.inset.length > 0 && (
                        <figure className="inset">
                          <span className="panel-label" lang="hi">फ़ाइल फ़ोटो · FILE PHOTO</span>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            key={insetSrc}
                            src={`/${insetSrc}.jpg`}
                            alt="MS Dhoni, file photo"
                            title={creditFor(insetSrc)}
                          />
                        </figure>
                      )}
                      <ol className="tiers">
                        {LADDER.map((k) => (
                          <li key={k} className={current?.tier === k ? "lit" : ""}>{TIER_NAMES[k]}</li>
                        ))}
                      </ol>
                    </aside>
                  </div>
                  <div className="ticker" aria-hidden>
                    <span key={run.input}>{tickerText}</span>
                  </div>
                </div>
              )}

              {phase === "won" && run && !showWorking && (
                <div className="final won">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/${run.image}.jpg`} alt={run.credit ? "MS Dhoni" : "Thala meme"} />
                  {run.credit && <span className="credit">{run.credit}</span>}
                  <div className="final-band">
                    <span lang="hi">{run.superOver ? "थला, अपील पर।" : "थला, किसी कारण से।"}</span>
                    <b>{run.superOver ? `Thala on appeal: ${run.superOver.hits.length} of ${run.superOver.total} ways.` : "Thala for a reason."}</b>
                  </div>
                </div>
              )}

              {phase === "lost" && run && !showWorking && (
                <div className="final lost">
                  <div className="bars" aria-hidden>
                    {Array.from({ length: 7 }, (_, i) => <i key={i} />)}
                  </div>
                  <div className="sorry">
                    <div className="sorry-hi" lang="hi">{run.superOver ? "आज का प्रसारण यहीं समाप्त होता है" : "रुकावट के लिए खेद है"}</div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/${run.image}.jpg`} alt="Not Thala meme" />
                    <div className="sorry-en">{run.superOver ? `Despite all ${run.superOver.total} ways: not Thala. Today's broadcast ends here.` : "Not Thala. Maybe that is also for a reason."}</div>
                  </div>
                </div>
              )}

              {(phase === "poweron" || phase === "ident" || staticOn) && <span className="osd" aria-hidden>CH 07</span>}
              <div className="glass" aria-hidden />
            </div>
          </div>

          <div className="controls">
            <button
              className="knob"
              style={{ transform: `rotate(${knob.ch * 45}deg)` }}
              onClick={() => { setKnob((k) => ({ ...k, ch: k.ch + 1 })); if (run) start(run.input); }}
              aria-label="Channel knob: replay"
              title="Replay"
            />
            <span className="knob-label">CHANNEL</span>
            <button
              className="knob"
              style={{ transform: `rotate(${knob.vol * 120 - 60}deg)` }}
              onClick={() => { setSound((s) => !s); setKnob((k) => ({ ...k, vol: k.vol ? 0 : 1 })); }}
              aria-label={sound ? "Volume knob: sound on" : "Volume knob: sound off"}
              title={sound ? "Sound on" : "Sound off"}
            />
            <span className="knob-label">VOLUME {sound ? "ON" : "OFF"}</span>
            <div className="grille" aria-hidden />
          </div>

          <div className="plate">
            <span className={`led ${phase === "off" ? "" : "on"}`} aria-hidden />
            THALATRON <small>colour · 1991</small>
          </div>
        </div>
      </section>

      <section className="table">
        <form
          className="tuner"
          onSubmit={(e) => {
            e.preventDefault();
            start(text);
          }}
        >
          <label htmlFor="q">
            <span lang="hi">कुछ भी लिखिए</span> · Type anything
          </label>
          <div className="tuner-row">
            <input
              id="q"
              value={text}
              maxLength={MAX_INPUT}
              onChange={(e) => setText(e.target.value)}
              placeholder="your name, a date, your boss…"
              autoComplete="off"
            />
            <button type="submit" disabled={!text.trim()}>Is it Thala?</button>
          </div>
          {phase === "running" && (
            <button type="button" className="linklike" onClick={skip}>
              Skip to the verdict
            </button>
          )}
        </form>

        {phase === "won" && run?.hit && (
          <div className="verdict won">
            <h2>{run.superOver ? "Thala, on appeal." : "Thala for a reason."}</h2>
            {run.superOver && (
              <p>
                The first {run.superOver.from} methods said no. The super over tried {run.superOver.total - run.superOver.from} more, and{" "}
                <b>{run.superOver.hits.length}</b> of them turned {run.N.toLocaleString("en-IN")} into 7. The third umpire has reviewed the footage: Thala, but only just.
              </p>
            )}
            <p className="how-label">How “{run.input}” {run.superOver ? "first" : ""} reached 7 (method {hitIndex} of {run.planned})</p>
            <div className="how">
              <div className="how-origin">
                {run.origin.map((l, i) => <div key={i} className="how-line">{l}</div>)}
              </div>
              <div className="how-name">{run.hit.name}</div>
              {run.hit.lines.map((l, i) => <div key={i} className="how-line">{l}</div>)}
              <div className="how-seven">= 7</div>
            </div>
            {run.hit.about && (
              <div className="about">
                <span className="about-label">The maths behind it</span>
                <p>{run.hit.about}</p>
              </div>
            )}
            {run.superOver && run.superOver.hits.length > 1 && (
              <Tried steps={run.superOver.hits.slice(1)} label={`The other ${run.superOver.hits.length - 1} way${run.superOver.hits.length === 2 ? "" : "s"} that also reached 7`} />
            )}
            {hitIndex > 1 && <Tried steps={run.steps.slice(0, hitIndex - 1)} label={`Before that, ${hitIndex - 1} method${hitIndex === 2 ? "" : "s"} missed. The maths behind each`} />}
            <ShareBar run={run} />
            <button className="linklike" onClick={() => setShowWorking((v) => !v)}>
              {showWorking ? "Back to the meme" : "See the full working on screen"}
            </button>
          </div>
        )}

        {phase === "lost" && run && (
          <div className="verdict lost">
            <h2>{run.superOver ? "Not Thala. Not by any means." : "Not Thala."}</h2>
            {run.superOver ? (
              <p>
                We tried every single way we know: all {run.superOver.total} of them, from {run.steps[0].name.split(/[:(]/)[0].trim()} to{" "}
                {run.steps[run.steps.length - 1].name.split(/[:(]/)[0].trim()}. {run.N.toLocaleString("en-IN")} refused to become 7 every time.
                The third umpire has gone home, the commentators have run out of words, and Doordarshan has switched to the night test card.
              </p>
            ) : (
              <p>
                “{run.input}” is {run.N.toLocaleString("en-IN")}. Despite {despiteList(run.steps)}, {run.N.toLocaleString("en-IN")} would not become 7. This is not Thala. Maybe that is also for a reason.
              </p>
            )}
            {!run.superOver && run.remaining > 0 && (
              <div className="keep-going">
                <button onClick={keepGoing}>Keep going? Play the super over</button>
                <span>All {run.remaining} other methods we know, complex to simple, at speed. If any of them makes {run.N.toLocaleString("en-IN")} into 7, it’s Thala on appeal.</span>
              </div>
            )}
            {run.cricket && (
              <p className="cricket">
                Closest we got: <b>{run.cricket.number}</b>. {run.cricket.text}
              </p>
            )}
            <div className="about">
              <span className="about-label">On the way, you met</span>
              {run.steps
                .filter((s) => s.tier === "E" || s.tier === "D")
                .slice(0, 3)
                .map((s) => (
                  <p key={s.id}>
                    <b>{s.name.split(/[:(]/)[0].trim()}.</b> {s.about}
                  </p>
                ))}
            </div>
            <Tried steps={run.steps} label={`All ${run.steps.length} methods tried, and the maths behind each`} />
            <ShareBar run={run} />
            <button className="linklike" onClick={() => setShowWorking((v) => !v)}>
              {showWorking ? "Back to the interruption" : "See the full working on screen"}
            </button>
          </div>
        )}
      </section>

      <footer className="foot">
        Every step is real maths, done in your browser. Same input, same proof. No AI was harmed.{" "}
        <Link href="/credits">Photo credits</Link>
      </footer>
    </main>
  );
}

/** Every method tried, with its result and the idea behind it, folded away until asked for. */
function Tried({ steps, label }: { steps: Step[]; label: string }) {
  return (
    <details className="tried">
      <summary>{label}</summary>
      <ol>
        {steps.map((s) => (
          <li key={s.id}>
            <b>{s.name}</b> <span className="tried-res">= {s.shown}</span>
            <p>{s.about}</p>
          </li>
        ))}
      </ol>
    </details>
  );
}
