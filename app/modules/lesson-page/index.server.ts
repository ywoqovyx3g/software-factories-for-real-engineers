import { runLessonAction } from "./lib/action.server";
import { loadLessonPage } from "./lib/load.server";

export type { LessonParams } from "./lib/ref";

export { loadLessonPage, runLessonAction };

export type LessonPageData = Awaited<ReturnType<typeof loadLessonPage>>;
