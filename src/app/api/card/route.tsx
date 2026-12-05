import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { buildRun, normalise } from "@/engine/run";

// Share card for a result link: the verdict, how it got there, and the meme.
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = normalise(searchParams.get("q") ?? "");
  const run = q ? buildRun(q) : null;

  const verdict = !run ? "Is it Thala?" : run.won ? "THALA FOR A REASON" : "NOT THALA";
  const detail = !run
    ? "Type anything. For one minute, real maths tries to make it 7."
    : run.won
      ? `${run.hit!.name}: ${run.hit!.lines[run.hit!.lines.length - 1]} = 7`
      : `Despite ${run.steps.length} methods, no 7. Maybe that is also for a reason.`;
  // Read the meme from disk: the image renderer refuses to fetch from the site's own host.
  const file = await readFile(path.join(process.cwd(), "public", `${run ? run.image : "memes/win-3"}.jpg`));
  const meme = `data:image/jpeg;base64,${file.toString("base64")}`;

  try {
    return new ImageResponse(
      (
        <div style={{ width: "100%", height: "100%", display: "flex", background: "#6b4527", padding: 28 }}>
          <div style={{ flex: 1, display: "flex", background: "#2b2420", borderRadius: 28, padding: 22 }}>
            <div
              style={{
                flex: 1,
                display: "flex",
                borderRadius: 40,
                overflow: "hidden",
                background: "#14213b",
                color: "#f3efd9",
              }}
            >
              <div style={{ flex: 1.15, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "40px 36px 36px 48px" }}>
                <div style={{ display: "flex", fontSize: 24, letterSpacing: 4, color: "#f2c94c" }}>THALADARSHAN · CH 07</div>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  {run && <div style={{ display: "flex", fontSize: 34, marginBottom: 10 }}>{`“${run.input}” = ${run.N.toLocaleString("en-IN")}`}</div>}
                  <div style={{ display: "flex", fontSize: 64, fontWeight: 700, lineHeight: 1, color: run && !run.won ? "#ffb4a8" : "#f2c94c" }}>{verdict}</div>
                  <div style={{ display: "flex", fontSize: 24, marginTop: 18, lineHeight: 1.35, color: "#d9d6c4" }}>{detail.slice(0, 150)}</div>
                </div>
                <div style={{ display: "flex", fontSize: 18, color: "#b9b7a6" }}>{run?.credit ? `Real maths. One minute. ${run.credit}` : "Real maths. One minute. Check yours."}</div>
              </div>
              <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", background: "#000" }}>
                {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
                <img src={meme} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
            </div>
          </div>
        </div>
      ),
      { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=86400, immutable" } },
    );
  } catch {
    return new Response("Could not draw the card", { status: 500 });
  }
}
