"use client";

import Link from "next/link";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { useProgress } from "@/exercises/progress";
import { Icon, type IconName } from "./icons";
import { SPEEDS, type SubtitleChoice, usePlayerSettings } from "./player-settings";
import { useSubtitles } from "./use-subtitles";

type Props = {
  title: string;
  poster: string | null;
  video: {
    path: string;
    sizeMb: number;
    low: { path: string; sizeMb: number } | null; // the small file for slow internet
    subtitles: { language: string; path: string }[];
  };
  exercises: { title: string; href: string; id: string }[];
};

const LANGUAGE_NAMES: Record<string, string> = { en: "English", ne: "नेपाली" };

export function VideoPlayer({ title, poster, video, exercises }: Props) {
  const box = useRef<HTMLDivElement>(null); // the whole player
  const player = useRef<HTMLVideoElement>(null); // the <video> itself
  const playButton = useRef<HTMLButtonElement>(null);
  const continueFrom = useRef<{ time: number; play: boolean } | null>(null); // see changeQuality

  const [started, setStarted] = useState(false); // false = still showing the cover
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [waiting, setWaiting] = useState(false); // waiting for the internet
  const [failed, setFailed] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0); // seconds
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [idle, setIdle] = useState(false); // nobody touched the player for 3 seconds

  const { settings, change } = usePlayerSettings();
  const languages = video.subtitles.map((subtitle) => subtitle.language);
  const subtitleChoice = possibleChoice(settings.subtitles, languages);
  const lines = useSubtitles(player, subtitleChoice);

  const useLow = settings.lowData && video.low !== null;
  const source = useLow && video.low ? video.low.path : video.path;

  // The next exercise is the first one without a green tick.
  const progress = useProgress();
  const nextExercise = exercises.find((exercise) => !progress[exercise.id]);

  // ---------- Keep the <video> and our settings the same ----------

  useEffect(() => {
    if (player.current) player.current.playbackRate = settings.speed;
  }, [settings.speed, source]);

  // After the student changes the quality, load the new file. (Not on the first visit.)
  useEffect(() => {
    if (continueFrom.current) player.current?.load();
  }, [source]);

  useEffect(() => {
    // The student can also leave full screen with the Esc key, so we listen to the browser.
    const update = () => setIsFullscreen(document.fullscreenElement === box.current);
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);

  // In full screen, hide the buttons after 3 quiet seconds. Any movement shows them again.
  useEffect(() => {
    if (!isFullscreen || !playing || idle) return;
    const wake = () => {
      clearTimeout(timer);
      timer = setTimeout(() => setIdle(true), 3000);
    };
    let timer = setTimeout(() => setIdle(true), 3000);
    const element = box.current;
    element?.addEventListener("pointermove", wake);
    element?.addEventListener("keydown", wake);
    return () => {
      clearTimeout(timer);
      element?.removeEventListener("pointermove", wake);
      element?.removeEventListener("keydown", wake);
    };
  }, [isFullscreen, playing, idle]);

  const hideControls = isFullscreen && playing && idle;

  // ---------- Actions ----------

  function play() {
    setStarted(true);
    setFailed(false);
    // play() can be refused, for example when the file is missing. onError shows the message.
    player.current?.play().catch(() => {});
    playButton.current?.focus({ preventScroll: true }); // so the Space key works straight away
  }

  function togglePlay() {
    if (player.current?.paused) play();
    else player.current?.pause();
  }

  function goTo(seconds: number) {
    if (!player.current || !duration) return;
    const safe = Math.min(Math.max(seconds, 0), duration); // never before 0 or after the end
    player.current.currentTime = safe;
    setTime(safe);
  }

  function toggleSound() {
    if (player.current) player.current.muted = !player.current.muted;
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else if (box.current?.requestFullscreen) {
      box.current.requestFullscreen().catch(() => {});
    } else {
      // iPhone: only the video itself can fill the screen, with Apple's own buttons.
      const iphone = player.current as (HTMLVideoElement & { webkitEnterFullscreen?(): void }) | null;
      iphone?.webkitEnterFullscreen?.();
    }
  }

  // A new quality is a new file, which would start from 0. So we remember the place first,
  // and onLoadedMetadata goes back to it.
  function changeQuality(lowData: boolean) {
    const now = player.current;
    if (now && started) continueFrom.current = { time: now.currentTime, play: !now.paused };
    change({ lowData });
  }

  function tryAgain() {
    continueFrom.current = { time, play: true };
    setFailed(false);
    player.current?.load();
  }

  function onKeyDown(event: KeyboardEvent) {
    setIdle(false);
    // Leave browser shortcuts (Ctrl+F) and the menus alone.
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target instanceof HTMLSelectElement) return;

    const actions: Record<string, () => void> = {
      ArrowLeft: () => goTo(time - 5),
      ArrowRight: () => goTo(time + 5),
      f: toggleFullscreen,
      m: toggleSound,
    };
    const action = actions[event.key];
    if (action) {
      event.preventDefault();
      action();
    }
  }

  return (
    <div
      ref={box}
      onKeyDown={onKeyDown}
      onPointerMove={() => idle && setIdle(false)}
      onPointerDown={() => idle && setIdle(false)}
      role="region"
      aria-label={`Video: ${title}`}
      className={`@container relative overflow-hidden bg-navy text-white ${
        isFullscreen ? "h-full" : "rounded-lg"
      } ${hideControls ? "cursor-none" : ""}`}
    >
      {/* ---------- The picture, and everything on top of it ---------- */}
      <div className={`relative w-full bg-black ${isFullscreen ? "h-full" : "aspect-video"}`}>
        <video
          ref={player}
          src={source}
          crossOrigin="anonymous"
          poster={poster ?? undefined}
          preload={started ? "metadata" : "none"} // no video download until the student presses play
          playsInline // on a phone, play inside the page
          onClick={togglePlay}
          onPlay={() => {
            setPlaying(true);
            setEnded(false);
          }}
          onPause={() => setPlaying(false)}
          onEmptied={() => setPlaying(false)} // the old file was taken out
          onEnded={() => {
            setEnded(true);
            setPlaying(false);
          }}
          onWaiting={() => setWaiting(true)}
          onPlaying={() => setWaiting(false)}
          onError={() => {
            setFailed(true);
            setWaiting(false);
            setPlaying(false);
          }}
          onVolumeChange={(event) => setMuted(event.currentTarget.muted)}
          onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
          onLoadedMetadata={(event) => {
            const loaded = event.currentTarget;
            setDuration(loaded.duration);
            loaded.playbackRate = settings.speed; // a new file goes back to normal speed
            if (continueFrom.current) {
              loaded.currentTime = continueFrom.current.time;
              if (continueFrom.current.play) loaded.play().catch(() => {});
              continueFrom.current = null;
            }
          }}
          className="size-full object-contain"
        >
          {video.subtitles.map((subtitle) => (
            <track
              key={subtitle.language}
              kind="subtitles"
              src={subtitle.path}
              srcLang={subtitle.language}
              label={LANGUAGE_NAMES[subtitle.language] ?? subtitle.language}
            />
          ))}
        </video>

        {/* Subtitles. pointer-events-none lets a click go through to the video. */}
        {lines.length > 0 && !ended && !failed && (
          <div
            className={`pointer-events-none absolute inset-x-0 flex flex-col items-center gap-1 px-3 text-center ${
              isFullscreen && !hideControls ? "bottom-32" : "bottom-[4%]"
            }`}
          >
            {lines.map((line) => (
              <p
                key={line.language}
                lang={line.language} // tells screen readers and fonts which language it is
                className={`whitespace-pre-line rounded bg-black/75 px-2 font-medium leading-snug ${
                  lines.length > 1
                    ? "text-[clamp(0.8125rem,2.1cqw,2.25rem)]"
                    : "text-[clamp(0.875rem,2.8cqw,2.75rem)]"
                }`}
              >
                {line.text}
              </p>
            ))}
          </div>
        )}

        {!started && (
          <button
            type="button"
            onClick={play}
            aria-label="Play the video"
            className="group absolute inset-0 flex items-center justify-center"
          >
            <span className="flex size-16 items-center justify-center rounded-full bg-navy text-white ring-4 ring-white group-hover:bg-brand sm:size-20">
              <Icon name="play" className="ml-1 size-8 sm:size-10" />
            </span>
          </button>
        )}

        {started && waiting && !failed && (
          <p
            role="status"
            className="pointer-events-none absolute left-3 top-3 rounded bg-black/75 px-3 py-1 font-medium"
          >
            Loading…
          </p>
        )}

        {failed && (
          <Message text="The video could not load. Check your internet.">
            <MessageButton onClick={tryAgain}>Try again</MessageButton>
          </Message>
        )}

        {ended && !failed && (
          <Message text={nextExercise ? "Now practise what you learned." : "The end"}>
            {nextExercise && (
              <Link
                href={nextExercise.href}
                className="flex min-h-11 items-center rounded-lg bg-white px-5 font-bold text-navy"
              >
                {nextExercise.title}
              </Link>
            )}
            <MessageButton onClick={play}>Watch again</MessageButton>
          </Message>
        )}
      </div>

      {/* ---------- The controls: under the video, or on top of it in full screen ---------- */}
      <div
        className={`bg-navy px-2 pb-2 pt-1 sm:px-4 ${
          isFullscreen ? "absolute inset-x-0 bottom-0 transition-opacity focus-within:opacity-100" : ""
        } ${hideControls ? "opacity-0" : ""}`}
      >
        <input
          type="range"
          min={0}
          max={duration || 1}
          step="any"
          value={time}
          disabled={!duration}
          onChange={(event) => goTo(Number(event.target.value))}
          aria-label="Place in the video"
          aria-valuetext={`${clock(time)} of ${clock(duration)}`}
          className="block h-8 w-full cursor-pointer accent-lamp disabled:cursor-default"
        />

        {/* @2xl means: when the PLAYER is at least 672px wide. sm: and lg: look at the whole
            window, but here the player can be narrow in a wide window, beside the exercises. */}
        <div className="flex flex-wrap items-center gap-x-1 @2xl:flex-nowrap">
          <ControlButton
            ref={playButton}
            icon={playing ? "pause" : "play"}
            label={playing ? "Pause" : "Play"}
            onClick={togglePlay}
          />
          <ControlButton icon="back" label="Go back 10 seconds" onClick={() => goTo(time - 10)} />
          <ControlButton
            icon={muted ? "muted" : "sound"}
            label={muted ? "Turn sound on" : "Turn sound off"}
            onClick={toggleSound}
          />
          {/* tabular-nums gives every number the same width, so the text doesn't shake. */}
          <p className="whitespace-nowrap px-2 tabular-nums">
            {clock(time)} / {clock(duration)}
          </p>

          {/* In a narrow player the menus go to their own line (order-last and w-full). */}
          <div className="order-last flex w-full flex-wrap gap-1 py-1 @2xl:order-none @2xl:ml-auto @2xl:w-auto @2xl:gap-2">
            {languages.length > 0 && (
              <Menu
                label="Subtitles"
                value={subtitleChoice}
                onChange={(value) => change({ subtitles: value as SubtitleChoice })}
              >
                {video.subtitles.map(({ language }) => (
                  <option key={language} value={language}>
                    {LANGUAGE_NAMES[language] ?? language}
                  </option>
                ))}
                {languages.length > 1 && <option value="both">Both</option>}
                <option value="off">Off</option>
              </Menu>
            )}

            <Menu
              label="Speed"
              value={String(settings.speed)}
              onChange={(value) => change({ speed: Number(value) })}
            >
              {SPEEDS.map((speed) => (
                <option key={speed} value={speed}>
                  {speed}x
                </option>
              ))}
            </Menu>

            {video.low && (
              <Menu
                label="Video size"
                value={useLow ? "low" : "normal"}
                onChange={(value) => changeQuality(value === "low")}
              >
                <option value="normal">Clear ({video.sizeMb} MB)</option>
                <option value="low">Low ({video.low.sizeMb} MB)</option>
              </Menu>
            )}
          </div>

          <ControlButton
            icon={isFullscreen ? "exitFullscreen" : "fullscreen"}
            label={isFullscreen ? "Leave full screen" : "Full screen"}
            onClick={toggleFullscreen}
            className="ml-auto @2xl:ml-1"
          />
        </div>
      </div>
    </div>
  );
}

// ---------- Small pieces used only here ----------

type ControlButtonProps = {
  icon: IconName;
  label: string;
  onClick: () => void;
  className?: string;
  ref?: React.Ref<HTMLButtonElement>;
};

function ControlButton({ icon, label, onClick, className = "", ref }: ControlButtonProps) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-label={label} // for screen readers
      title={label} // for the mouse
      className={`flex size-11 shrink-0 items-center justify-center rounded-lg hover:bg-white/15 ${className}`}
    >
      <Icon name={icon} />
    </button>
  );
}

type MenuProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
};

// A normal <select>: phones open their own big menu for it, and keyboards already work.
function Menu({ label, value, onChange, children }: MenuProps) {
  return (
    <select
      aria-label={label}
      title={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="min-h-11 flex-auto rounded-lg border border-slate-400 bg-navy px-2 text-white"
    >
      {/* The group shows the name of the menu when it opens. The list opens in white,
          so its texts need to be dark. */}
      <optgroup label={label} className="bg-white text-ink">
        {children}
      </optgroup>
    </select>
  );
}

// Covers the picture with one short text and its buttons.
function Message({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-navy/95 px-4 text-center">
      <p role="status" className="font-heading text-xl font-bold sm:text-3xl">
        {text}
      </p>
      <div className="flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  );
}

function MessageButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-11 rounded-lg border border-white px-5 font-bold"
    >
      {children}
    </button>
  );
}

// ---------- Helpers ----------

// The student may have saved "Nepali", but this story may have only English subtitles.
function possibleChoice(wanted: SubtitleChoice, languages: string[]): SubtitleChoice {
  if (wanted === "off" || languages.length === 0) return "off";
  if (wanted === "both" && languages.length > 1) return "both";
  if (languages.includes(wanted)) return wanted;
  return languages[0] as SubtitleChoice;
}

// 65 becomes "1:05"
function clock(seconds: number) {
  const whole = Math.floor(seconds || 0);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}