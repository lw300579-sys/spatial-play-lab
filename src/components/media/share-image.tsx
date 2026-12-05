import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import type { CaptureStill } from "./capture-stage";

export const shareImageSize = { width: 1200, height: 630 };

export async function renderShareImage({
  title,
  subtitle,
  stills,
}: {
  title: string;
  subtitle: string;
  stills: readonly CaptureStill[];
}) {
  const captures = await Promise.all(
    stills.map(async ({ src }) => {
      const { data, info } = await sharp(join(process.cwd(), "public", src))
        .resize({ width: 500, height: 464, fit: "inside" })
        .png()
        .toBuffer({ resolveWithObject: true });
      return {
        src: `data:image/png;base64,${data.toString("base64")}`,
        width: info.width,
        height: info.height,
      };
    }),
  );

  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: "#f6f7f5", color: "#172922", padding: 44, gap: 38 }}>
      <div style={{ display: "flex", flexDirection: "column", width: 530, padding: "24px 0", justifyContent: "space-between" }}>
        <div style={{ display: "flex", fontSize: 20, letterSpacing: 2, color: "#214e3b", fontWeight: 600 }}>ARI SWERDLOW</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 72, fontWeight: 700, lineHeight: 1, letterSpacing: -4 }}>{title}</div>
          <div style={{ display: "flex", marginTop: 22, fontSize: 25, lineHeight: 1.3, color: "#42544a" }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", fontSize: 19, color: "#42544a" }}>ari-swerdlow.vercel.app</div>
      </div>
      <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center", gap: 17, padding: 20, background: "#1b3026" }}>
        {captures.map((capture, index) => (
          // eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders its input to PNG.
          <img key={stills[index].src} src={capture.src} width={capture.width} height={capture.height} alt={stills[index].alt} />
        ))}
      </div>
    </div>,
    shareImageSize,
  );
}
