import Image from "next/image";

export interface CaptureStill {
  src: string;
  alt: string;
  aspectRatio: `${number}/${number}`;
  caption?: string;
}

export function CaptureStage({
  stills,
  sizes,
  className = "",
}: {
  stills: readonly CaptureStill[];
  sizes: string;
  className?: string;
}) {
  return (
    <div className={`capture-stage ${className}`}>
      {stills.map((still) => {
        const [width, height] = still.aspectRatio.split("/").map(Number);
        return (
          <figure key={still.src} className="capture-stage-figure">
            <Image
              src={still.src}
              alt={still.alt}
              width={width}
              height={height}
              sizes={sizes}
              className="capture-stage-image"
            />
            {still.caption && <figcaption>{still.caption}</figcaption>}
          </figure>
        );
      })}
    </div>
  );
}
