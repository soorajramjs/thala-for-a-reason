import type { Metadata } from "next";
import Link from "next/link";
import { PHOTOS } from "@/engine/photos";

export const metadata: Metadata = { title: "Photo credits · Thaladarshan" };

export default function Credits() {
  return (
    <main className="room credits">
      <h1>Photo credits</h1>
      <p>
        The Dhoni photos come from Wikimedia Commons, under licences that allow reuse with credit. They are shown
        unedited, with a caption band laid over them on screen.
      </p>
      <ul>
        {PHOTOS.map((p) => (
          <li key={p.file}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/photos/${p.file}.jpg`} alt={p.title} />
            <span>
              <a href={p.source} target="_blank" rel="noreferrer">{p.title}</a>
              <br />
              by {p.author} · {p.license}
            </span>
          </li>
        ))}
      </ul>
      <p>The meme images are fan-made memes, used as memes.</p>
      <p>
        <Link href="/">Back to the set</Link>
      </p>
    </main>
  );
}
