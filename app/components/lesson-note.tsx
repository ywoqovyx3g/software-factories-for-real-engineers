import { useState } from "react";
import { useFetcher } from "react-router";
import { describeNoteDraft } from "~/modules/lesson-notes";
import { Button } from "~/components/ui/button";
import { CharacterCount, LessonPanel } from "~/components/lesson-panel";
import { Textarea } from "~/components/ui/textarea";
import { NotebookPen, Lock } from "lucide-react";
import { formatRelativeTime } from "~/lib/utils";
import type { LessonPageData } from "~/modules/lesson-page/index.server";

export function LessonNote({
  note,
}: {
  note: Extract<LessonPageData, { view: "full" }>["note"];
}) {
  const fetcher = useFetcher<{ ok: boolean; error?: string }>();
  const [body, setBody] = useState(note?.body ?? "");
  const isSaving = fetcher.state !== "idle";
  const error = fetcher.data?.error;
  const draft = describeNoteDraft(body, note?.body ?? null);

  return (
    <LessonPanel
      icon={NotebookPen}
      title="Your notes"
      aside={
        <>
          <Lock className="size-3" />
          Only you can see these
        </>
      }
    >
      <fetcher.Form method="post" className="space-y-2">
        <input type="hidden" name="intent" value="save-note" />
        <Textarea
          name="body"
          rows={4}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="Jot down what you want to remember from this lesson..."
          aria-label="Your notes"
          className="resize-y"
        />
        <div className="flex items-center gap-3">
          <Button type="submit" size="sm" disabled={isSaving || !draft.canSave}>
            {isSaving ? "Saving..." : "Save note"}
          </Button>
          <NoteStatus
            error={error}
            unsaved={draft.unsaved}
            updatedAt={note?.updatedAt}
          />
          <CharacterCount length={draft.length} max={draft.max} />
        </div>
      </fetcher.Form>
    </LessonPanel>
  );
}

function NoteStatus({
  error,
  unsaved,
  updatedAt,
}: {
  error: string | undefined;
  unsaved: boolean;
  updatedAt: string | undefined;
}) {
  if (error) return <span className="text-xs text-destructive">{error}</span>;
  if (unsaved) {
    return (
      <span className="text-xs text-muted-foreground">Unsaved changes</span>
    );
  }
  if (!updatedAt) return null;
  return (
    <span suppressHydrationWarning className="text-xs text-muted-foreground">
      Saved · last edited {formatRelativeTime(updatedAt)}
    </span>
  );
}
