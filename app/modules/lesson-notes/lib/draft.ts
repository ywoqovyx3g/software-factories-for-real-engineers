import { MAX_NOTE_LENGTH } from "~/lib/notes";

export type NoteDraft = {
  length: number;
  max: number;
  tooLong: boolean;
  unsaved: boolean;
  canSave: boolean;
};

export function describeDraft(
  draft: string,
  savedBody: string | null
): NoteDraft {
  // The save action stores the trimmed body and checks its limit on the
  // trimmed length, so judge the draft by what would actually be stored.
  const stored = draft.trim();
  const tooLong = stored.length > MAX_NOTE_LENGTH;
  const unsaved = stored !== (savedBody ?? "");
  return {
    length: stored.length,
    max: MAX_NOTE_LENGTH,
    tooLong,
    unsaved,
    // The save action rejects an empty body, so an empty draft cannot be saved.
    canSave: unsaved && stored.length > 0 && !tooLong,
  };
}
