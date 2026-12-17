import { existsSync } from "node:fs";
import { join } from "node:path";
import { listening } from "./listening";

// Keep an unavailable recording out of the attempt entirely; never score a text substitute as Listening.
export function hasListeningAudio() {
  return listening.every((section) => !!section.audio && existsSync(join(process.cwd(), "public", section.audio)));
}
