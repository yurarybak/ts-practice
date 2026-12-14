import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Prints a section header for a lesson, derived from the lesson's file path,
 * e.g. "========== 05-generics / 03-generic-types ==========".
 *
 * Usage at the top of a lesson: `banner(import.meta.url);`
 */
export function banner(moduleUrl: string): void {
  const file = fileURLToPath(moduleUrl);
  const topic = path.basename(path.dirname(file));
  const lesson = path.basename(file, path.extname(file));

  console.log(`\n========== ${topic} / ${lesson} ==========`);
}
