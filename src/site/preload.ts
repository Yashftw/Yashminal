import { projects } from "@/components/ProjectArchive";
import profileImg from "@/assets/profile.png";

export const RESUME_PDF = "/Yashraj-Yadav-Resume.pdf";
export const RESUME_PREVIEW = "/resume-preview.webp";

/* Held on purpose: a decoded image that is still referenced stays in the
   browser's memory cache, so it paints the moment its section glitches in. */
const kept: HTMLImageElement[] = [];
let started = false;

/** Fetch and decode every picture the page will show. Called as soon as the
 *  app loads, so it all happens behind the boot sequence. */
export function preloadImages() {
  if (started || typeof Image === "undefined") return;
  started = true;
  const urls = [profileImg, ...projects.map((p) => p.image).filter((u): u is string => !!u), RESUME_PREVIEW];
  urls.forEach((src) => {
    const img = new Image();
    img.decoding = "async";
    img.src = src;
    img.decode?.().catch(() => {
      /* a missing picture just falls back to the animated placeholder */
    });
    kept.push(img);
  });
}
