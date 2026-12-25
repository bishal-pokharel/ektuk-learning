import { useMemo } from "react";
import { toObject, useSaved, writeSaved } from "@/browser-storage";

// The student's choices are remembered, so they choose only once for all stories.
const KEY = "ektuk-player";

export const SPEEDS = [0.75, 1, 1.25, 1.5];

export type SubtitleChoice = "en" | "ne" | "both" | "off";
const SUBTITLE_CHOICES: unknown[] = ["en", "ne", "both", "off"];

type Settings = { subtitles: SubtitleChoice; speed: number; lowData: boolean };

export function usePlayerSettings() {
  const text = useSaved(KEY);

  const settings: Settings = useMemo(() => {
    const saved = toObject(text);
    return {
      // Use the saved value only if it is one we know. If not, use the normal one.
      subtitles: SUBTITLE_CHOICES.includes(saved.subtitles)
        ? (saved.subtitles as SubtitleChoice)
        : "en",
      speed: SPEEDS.includes(saved.speed as number) ? (saved.speed as number) : 1,
      lowData: saved.lowData === true,
    };
  }, [text]);

  // Partial means: give only the setting that changed, e.g. change({ speed: 1.25 })
  function change(part: Partial<Settings>) {
    writeSaved(KEY, { ...settings, ...part });
  }

  return { settings, change };
}