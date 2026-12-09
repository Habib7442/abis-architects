import { getCurrentlyBuilding } from "@/sanity/lib/queries";
import { CurrentlyBuildingRow } from "./currently-building-row";

/** "Currently building" row (prompts/011), shared by Home and /construction, backed by Sanity. */
export async function CurrentlyBuilding({ className, headingLevel = "h2" }: { className?: string; headingLevel?: "h2" | "h3" }) {
  const photos = await getCurrentlyBuilding();
  if (photos.length === 0) return null;
  return <CurrentlyBuildingRow photos={photos} className={className} headingLevel={headingLevel} />;
}
