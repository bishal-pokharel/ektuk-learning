import { type RefObject, useEffect, useState } from "react";
import type { SubtitleChoice } from "./player-settings";

// Gives the subtitle lines to show right now, Nepali first.
// The browser reads the files and watches the clock. We only draw the words ourselves,
// because the browser's own subtitles can't show two languages neatly.
export function useSubtitles(video: RefObject<HTMLVideoElement | null>, choice: SubtitleChoice) {
  const [lines, setLines] = useState<Record<string, string>>({}); // e.g. { en: "Hello" }

  useEffect(() => {
    const player = video.current;
    if (!player) return;

    const wanted = [...player.textTracks].filter(
      (track) => choice === "both" || track.language === choice,
    );

    // Runs each time a line starts or ends.
    function update() {
      const next: Record<string, string> = {};
      for (const track of wanted) {
        next[track.language] = [...(track.activeCues ?? [])]
          // textContent gives only the words. Any HTML inside the file is thrown away.
          .map((cue) => (cue as VTTCue).getCueAsHTML().textContent)
          .join("\n");
      }
      setLines(next);
    }

    // On an iPhone, full screen uses Apple's own player, which can't show our words.
    // So there we let the browser draw the subtitles.
    function setModes(mode: TextTrackMode) {
      for (const track of wanted) track.mode = mode;
    }
    const enterPhoneFullscreen = () => setModes("showing");
    const leavePhoneFullscreen = () => setModes("hidden");

    // "hidden" = download the file and follow it, but don't draw it. "disabled" = no download.
    setModes("hidden");
    for (const track of wanted) track.addEventListener("cuechange", update);
    player.addEventListener("webkitbeginfullscreen", enterPhoneFullscreen);
    player.addEventListener("webkitendfullscreen", leavePhoneFullscreen);

    // React runs this before the next choice, and when the player leaves the page.
    return () => {
      setModes("disabled");
      setLines({});
      for (const track of wanted) track.removeEventListener("cuechange", update);
      player.removeEventListener("webkitbeginfullscreen", enterPhoneFullscreen);
      player.removeEventListener("webkitendfullscreen", leavePhoneFullscreen);
    };
  }, [video, choice]);

  return ["ne", "en"].map((language) => ({ language, text: lines[language] })).filter((l) => l.text);
}