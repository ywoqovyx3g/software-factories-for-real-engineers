import { describeDraft, type NoteDraft } from "./lib/draft";

export type { NoteDraft };

export function describeNoteDraft(
  draft: string,
  savedBody: string | null
): NoteDraft {
  return describeDraft(draft, savedBody);
}
