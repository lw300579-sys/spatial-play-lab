import { renderShareImage, shareImageSize } from "@/components/media/share-image";
import { gameplay } from "@/data/gameplay";

export const alt = "Ari Swerdlow · I build software you move. Full frames from Jiku Baseball and Jiku Boxing.";
export const size = shareImageSize;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderShareImage({
    title: "I build software you move.",
    subtitle: "Camera-first games, training tools, and sports analysis.",
    stills: [gameplay.baseball.stills[0], gameplay.boxing.stills[1]],
  });
}
