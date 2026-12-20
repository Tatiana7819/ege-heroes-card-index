"use client";

import React, { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX, Music, ChevronDown } from "lucide-react";

type TrackId = "silent" | "salon" | "library" | "waltz";

const TRACKS: { id: TrackId; label: string; bpm: number; notes: number[] }[] = [
  { id: "silent", label: "Без музыки (Тишина)", bpm: 60, notes: [] },
  {
    id: "salon",
    label: "Камерный салон (ля минор)",
    bpm: 72,
    // Gentle Am - F - C - G arpeggio frequencies
    notes: [220, 261.63, 329.63, 440, 174.61, 220, 261.63, 349.23, 261.63, 329.63, 392, 523.25, 196, 246.94, 293.66, 392],
  },
  {
    id: "library",
    label: "Тихая библиотека (фа мажор)",
    bpm: 64,
    notes: [174.61, 220, 261.63, 349.23, 233.08, 293.66, 349.23, 466.16, 196, 261.63, 329.63, 392, 174.61, 220, 261.63, 349.23],
  },
  {
    id: "waltz",
    label: "Осенний вальс (ре минор)",
    bpm: 84,
    notes: [146.83, 220, 261.63, 293.66, 220, 261.63, 174.61, 261.63, 329.63, 196, 246.94, 293.66],
  },
];

export function AmbientMusicPlayer() {
  const [track, setTrack] = useState<TrackId>("silent");
  const [volume, setVolume] = useState<number>(0.25);
  const [isOpen, setIsOpen] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stepRef = useRef<number>(0);

  const stopAudio = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setTargetAtTime(
        track === "silent" ? 0 : volume * 0.16,
        audioCtxRef.current.currentTime,
        0.08
      );
    }
  }, [volume, track]);

  useEffect(() => {
    stopAudio();

    if (track === "silent") {
      return;
    }

    const activeTrack = TRACKS.find((t) => t.id === track);
    if (!activeTrack || activeTrack.notes.length === 0) return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    if (!masterGainRef.current) {
      const gain = ctx.createGain();
      gain.gain.value = volume * 0.16;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 1100;
      gain.connect(filter);
      filter.connect(ctx.destination);
      masterGainRef.current = gain;
    }

    const playNote = (freq: number) => {
      if (!audioCtxRef.current || !masterGainRef.current) return;
      const now = audioCtxRef.current.currentTime;
      const osc = audioCtxRef.current.createOscillator();
      const osc2 = audioCtxRef.current.createOscillator();
      const noteGain = audioCtxRef.current.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(freq * 2, now);

      const harmonicGain = audioCtxRef.current.createGain();
      harmonicGain.gain.setValueAtTime(0.15, now);

      noteGain.gain.setValueAtTime(0.001, now);
      noteGain.gain.exponentialRampToValueAtTime(0.7, now + 0.06);
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + 1.9);

      osc.connect(noteGain);
      osc2.connect(harmonicGain);
      harmonicGain.connect(noteGain);
      noteGain.connect(masterGainRef.current);

      osc.start(now);
      osc2.start(now);
      osc.stop(now + 2.0);
      osc2.stop(now + 2.0);
    };

    stepRef.current = 0;
    const intervalMs = Math.round((60 / activeTrack.bpm) * 1000);
    playNote(activeTrack.notes[0]);
    stepRef.current = 1;

    timerRef.current = setInterval(() => {
      const idx = stepRef.current % activeTrack.notes.length;
      playNote(activeTrack.notes[idx]);
      stepRef.current += 1;
    }, intervalMs);

    return () => {
      stopAudio();
    };
  }, [track]);

  useEffect(() => {
    return () => {
      stopAudio();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const isPlaying = track !== "silent";

  return (
    <div className="relative">
      <div className="flex items-center rounded-full border border-[#DFD5C5] bg-white/90 shadow-xs overflow-hidden">
        <button
          type="button"
          onClick={() => setTrack(isPlaying ? "silent" : "salon")}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
            isPlaying
              ? "bg-[#2E4A3E] text-[#FBF9F5]"
              : "text-[#574F47] hover:bg-[#F4EFE6]"
          }`}
          title={isPlaying ? "Выключить музыку" : "Включить фоновую музыку"}
        >
          {isPlaying ? (
            <Volume2 className="w-3.5 h-3.5" />
          ) : (
            <VolumeX className="w-3.5 h-3.5" />
          )}
          <span className="hidden sm:inline">
            {isPlaying ? "Музыка вкл." : "Без звука"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          className="flex items-center gap-1 px-2 py-1.5 text-xs text-[#625A52] hover:bg-[#F4EFE6] border-l border-[#E5DDD0] cursor-pointer"
          aria-label="Выбрать музыкальное оформление"
        >
          <Music className="w-3.5 h-3.5" />
          <ChevronDown className="w-3 h-3" />
        </button>
      </div>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-72 rounded-xl border border-[#DFD5C5] bg-[#FBF9F5] shadow-lg z-40 p-3 space-y-3">
            <div className="flex items-center justify-between border-b border-[#E5DDD0] pb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#625A52]">
                Музыкальное сопровождение
              </span>
              <span className="text-[11px] text-[#7A2E34]">
                {isPlaying ? "Играет" : "Тишина"}
              </span>
            </div>

            <div className="space-y-1">
              {TRACKS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTrack(t.id);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors flex items-center justify-between cursor-pointer ${
                    track === t.id
                      ? "bg-[#7A2E34]/10 text-[#7A2E34] font-semibold"
                      : "text-[#3B352F] hover:bg-[#EFE9DF]"
                  }`}
                >
                  <span>{t.label}</span>
                  {track === t.id && (
                    <span className="w-2 h-2 rounded-full bg-[#7A2E34]" />
                  )}
                </button>
              ))}
            </div>

            {isPlaying && (
              <div className="pt-1 border-t border-[#E5DDD0]">
                <label className="flex items-center justify-between text-[11px] text-[#625A52] mb-1">
                  <span>Громкость</span>
                  <span>{Math.round(volume * 100)}%</span>
                </label>
                <input
                  type="range"
                  min={0.05}
                  max={0.8}
                  step={0.05}
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  className="w-full accent-[#7A2E34] cursor-pointer"
                />
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
