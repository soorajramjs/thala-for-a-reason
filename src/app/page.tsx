import type { Metadata } from "next";
import Thaladarshan from "@/components/Thaladarshan";
import { normalise } from "@/engine/run";

// The page reads ?q= on every request (shared links play straight away), so it is not prerendered.
export const instant = false;

type Props = { searchParams: Promise<{ q?: string | string[] }> };

async function readQ(searchParams: Props["searchParams"]) {
  const { q } = await searchParams;
  return normalise(Array.isArray(q) ? q[0] ?? "" : q ?? "");
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = await readQ(searchParams);
  const card = `/api/card${q ? `?q=${encodeURIComponent(q)}` : ""}`;
  const title = q ? `Is “${q}” Thala? · Thaladarshan` : "Thaladarshan · Is it Thala?";
  return {
    title,
    openGraph: { title, images: [{ url: card, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, images: [card] },
  };
}

export default async function Page({ searchParams }: Props) {
  const q = await readQ(searchParams);
  return <Thaladarshan key={q} initial={q} />;
}
