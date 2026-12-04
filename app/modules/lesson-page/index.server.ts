import { runLessonAction } from "./lib/action.server";
import { loadLessonPage } from "./lib/load.server";

export type { LessonParams } from "./lib/ref";

/** Everything the lesson page shows, for whoever is asking. */
export { loadLessonPage, runLessonAction };

export type LessonPageData = Awaited<ReturnType<typeof loadLessonPage>>;
