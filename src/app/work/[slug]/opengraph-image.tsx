import { notFound } from "next/navigation";
import { renderShareImage, shareImageSize } from "@/components/media/share-image";
import { flagshipSlugs, getFlagshipCaseStudy } from "@/data/case-studies";
import { getFlagshipGameplay } from "@/data/gameplay";

export const alt = "Ari Swerdlow · Selected work";
export const size = shareImageSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return flagshipSlugs;
}

export default async function OpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const caseStudy = getFlagshipCaseStudy(slug);
  if (!caseStudy) notFound();

  const capture = getFlagshipGameplay(slug);
  return renderShareImage({
    title: caseStudy.title,
    subtitle: caseStudy.leadDecision.title,
    stills: capture?.stills ?? [caseStudy.preview],
  });
}
