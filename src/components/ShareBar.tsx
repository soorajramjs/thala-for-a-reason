"use client";

import { useState } from "react";
import type { Run } from "@/engine/run";

export function shareText(run: Run) {
  if (run.superOver)
    return run.won
      ? `“${run.input}” failed the first ${run.superOver.from} methods, then ${run.superOver.hits.length} of ${run.superOver.total} found a 7 in the super over. Thala on appeal. Check yours:`
      : `Despite all ${run.superOver.total} ways of real maths, “${run.input}” is not Thala. Not by any means. Check yours:`;
  return run.won
    ? `“${run.input}” = 7. ${run.hit?.name}. Thala for a reason. Check yours on Thaladarshan:`
    : `Despite ${run.steps.length} methods of real maths, “${run.input}” is not Thala. Maybe that is also for a reason. Check yours:`;
}

export default function ShareBar({ run }: { run: Run }) {
  const [copied, setCopied] = useState(false);
  const url = typeof window === "undefined" ? "" : `${window.location.origin}/?q=${encodeURIComponent(run.input)}`;
  const text = shareText(run);
  const card = `/api/card?q=${encodeURIComponent(run.input)}`;

  const native = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Thaladarshan", text, url });
      } catch {
        /* closed */
      }
    } else copy();
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <div className="share">
      <button onClick={native}>Share</button>
      <a href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`} target="_blank" rel="noreferrer">WhatsApp</a>
      <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer">X</a>
      <button onClick={copy}>{copied ? "Copied" : "Copy link"}</button>
      <a href={card} download={`thala-${run.input.replace(/\W+/g, "-")}.png`}>Save the card</a>
    </div>
  );
}
