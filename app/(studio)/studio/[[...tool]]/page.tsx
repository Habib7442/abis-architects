import { NextStudio } from "next-sanity/studio";
import config from "@/sanity.config";

// `robots: noindex` and `referrer: same-origin` from next-sanity (AC-1).
export { metadata, viewport } from "next-sanity/studio";

export default function StudioPage() {
  return <NextStudio config={config} />;
}
