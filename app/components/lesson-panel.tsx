import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "~/components/ui/card";
import { cn } from "~/lib/utils";

// The notes and discussion panels share this frame so they cannot drift
// apart again (issue #10).
export function LessonPanel({
  icon: Icon,
  title,
  aside,
  children,
}: {
  icon: LucideIcon;
  title: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Card className="mb-8">
      <CardContent className="p-6">
        <div className="mb-4 flex items-center gap-2">
          <Icon className="size-5 text-primary" />
          <h2 className="text-xl font-semibold">{title}</h2>
          {aside && (
            <span className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
              {aside}
            </span>
          )}
        </div>
        {children}
      </CardContent>
    </Card>
  );
}

export function CharacterCount({
  length,
  max,
}: {
  length: number;
  max: number;
}) {
  return (
    <span
      className={cn(
        "ml-auto text-xs",
        length > max ? "text-destructive" : "text-muted-foreground"
      )}
    >
      {length} / {max}
    </span>
  );
}
