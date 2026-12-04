import { MAX_NOTE_LENGTH } from "~/lib/notes";

export type NoteDraft = {
  length: number;
  max: number;
  tooLong: boolean;
  unsaved: boolean;
  canSave: boolean;
};

export function describe(draft: string, savedBody: string | null): NoteDraft {
  const tooLong = draft.length > MAX_NOTE_LENGTH;
  const empty = draft.trim().length === 0;
  const unsaved = draft !== (savedBody ?? "");
  return {
    length: draft.length,
    max: MAX_NOTE_LENGTH,
    tooLong,
    unsaved,
    // The save action rejects an empty body, so an empty draft cannot be saved.
    canSave: unsaved && !empty && !tooLong,
  };
}
