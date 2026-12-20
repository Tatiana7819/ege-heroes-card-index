"use client";

import React, { useRef, useState } from "react";
import { toPng } from "html-to-image";
import {
  X,
  Download,
  Copy,
  Check,
  Award,
  Camera,
  UserCheck,
} from "lucide-react";
import type {
  WorkRow,
  HeroRow,
  ToponymRow,
  InsertedEpisodeRow,
  StudentProfileRow,
} from "@/db/schema";

interface TeacherReportModalProps {
  works: WorkRow[];
  heroes: HeroRow[];
  toponyms: ToponymRow[];
  episodes: InsertedEpisodeRow[];
  selectedWork: WorkRow;
  profile: StudentProfileRow;
  onUpdateProfile: (payload: {
    studentName: string;
    teacherName: string;
    goalNote: string;
  }) => Promise<void>;
  onClose: () => void;
}

export function TeacherReportModal({
  works,
  heroes,
  toponyms,
  episodes,
  selectedWork,
  profile,
  onUpdateProfile,
  onClose,
}: TeacherReportModalProps) {
  const reportRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [studentName, setStudentName] = useState(profile.studentName);
  const [teacherName, setTeacherName] = useState(profile.teacherName);
  const [savingProfile, setSavingProfile] = useState(false);
  const [downloadNote, setDownloadNote] = useState("");

  const completedWorksCount = works.filter((w) => w.isCompleted).length;
  const totalHeroesCount = heroes.length;
  const totalToponymsCount = toponyms.length;
  const totalEpisodesCount = episodes.length;
  const overallPercent = Math.round((completedWorksCount / works.length) * 100);

  const currentWorkHeroes = heroes.filter((h) => h.workId === selectedWork.id);
  const currentWorkToponyms = toponyms.filter(
    (t) => t.workId === selectedWork.id
  );
  const currentWorkEpisodes = episodes.filter(
    (e) => e.workId === selectedWork.id
  );

  const todayFormatted = new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const handleSaveNames = async () => {
    setSavingProfile(true);
    try {
      await onUpdateProfile({
        studentName,
        teacherName,
        goalNote: profile.goalNote,
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const generateFallbackCanvasPng = (): string => {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 860;
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";

    ctx.fillStyle = "#FBF9F5";
    ctx.fillRect(0, 0, 1200, 860);

    ctx.strokeStyle = "#7A2E34";
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, 1152, 812);

    ctx.fillStyle = "#7A2E34";
    ctx.font = "bold 28px Georgia, serif";
    ctx.fillText("ОТЧЁТ О ПРОГРЕССЕ: КАРТОТЕКА ЕГЭ ПО ЛИТЕРАТУРЕ", 56, 78);

    ctx.fillStyle = "#4A4139";
    ctx.font = "18px sans-serif";
    ctx.fillText(
      `Ученик: ${studentName || "Ученик 11 класса"}   |   Дата: ${todayFormatted}${
        teacherName ? `   |   Учитель: ${teacherName}` : ""
      }`,
      56,
      114
    );

    // Metrics
    const metrics = [
      { label: "Произведений проработано", val: `${completedWorksCount} / ${works.length}` },
      { label: "Карточек героев", val: `${totalHeroesCount}` },
      { label: "Отмечено топонимов", val: `${totalToponymsCount}` },
      { label: "Вставных эпизодов", val: `${totalEpisodesCount}` },
    ];
    metrics.forEach((m, idx) => {
      const x = 56 + idx * 276;
      ctx.fillStyle = "#F4EFE6";
      ctx.fillRect(x, 145, 256, 88);
      ctx.strokeStyle = "#D8CEBE";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, 145, 256, 88);
      ctx.fillStyle = "#7A2E34";
      ctx.font = "bold 30px Georgia, serif";
      ctx.fillText(m.val, x + 20, 190);
      ctx.fillStyle = "#625A52";
      ctx.font = "14px sans-serif";
      ctx.fillText(m.label, x + 20, 218);
    });

    // 28 works matrix
    ctx.fillStyle = "#1E1B18";
    ctx.font = "bold 18px Georgia, serif";
    ctx.fillText("Статус по 28 произведениям списка ЕГЭ:", 56, 274);

    works.forEach((w, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const x = 56 + col * 276;
      const y = 294 + row * 48;
      const wHeroes = heroes.filter((h) => h.workId === w.id).length;

      ctx.fillStyle = w.isCompleted ? "#E9EFEA" : wHeroes > 0 ? "#FAF4E6" : "#FFFFFF";
      ctx.fillRect(x, y, 264, 40);
      ctx.strokeStyle = w.isCompleted ? "#2E4A3E" : "#DFD5C5";
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, 264, 40);

      ctx.fillStyle = w.isCompleted ? "#2E4A3E" : "#1E1B18";
      ctx.font = "bold 13px sans-serif";
      const shortTitle =
        w.title.length > 22 ? `${w.title.slice(0, 20)}…` : w.title;
      ctx.fillText(`${w.number}. ${shortTitle}`, x + 10, y + 25);

      ctx.fillStyle = "#625A52";
      ctx.font = "12px sans-serif";
      ctx.fillText(`${wHeroes} г.`, x + 225, y + 25);
    });

    // Current work spotlight
    ctx.fillStyle = "#7A2E34";
    ctx.font = "bold 18px Georgia, serif";
    ctx.fillText(
      `Текущее произведение: № ${selectedWork.number}. ${selectedWork.author} «${selectedWork.title}»`,
      56,
      670
    );
    ctx.fillStyle = "#3B352F";
    ctx.font = "15px sans-serif";
    const heroNames =
      currentWorkHeroes.map((h) => h.name).join(", ") || "пока не выписаны";
    ctx.fillText(`Герои (${currentWorkHeroes.length}): ${heroNames.slice(0, 95)}`, 56, 704);
    const topoNames =
      currentWorkToponyms.map((t) => t.name).join(", ") || "пока не отмечены";
    ctx.fillText(`Топонимы (${currentWorkToponyms.length}): ${topoNames.slice(0, 95)}`, 56, 734);
    const epNames =
      currentWorkEpisodes.map((e) => e.title).join(", ") || "пока не добавлены";
    ctx.fillText(`Вставные эпизоды (${currentWorkEpisodes.length}): ${epNames.slice(0, 90)}`, 56, 764);

    return canvas.toDataURL("image/png");
  };

  const handleDownloadScreenshot = async () => {
    setDownloading(true);
    setDownloadNote("");
    try {
      let dataUrl = "";
      if (reportRef.current) {
        try {
          dataUrl = await toPng(reportRef.current, {
            cacheBust: true,
            pixelRatio: 2,
            backgroundColor: "#FBF9F5",
          });
        } catch {
          dataUrl = generateFallbackCanvasPng();
        }
      } else {
        dataUrl = generateFallbackCanvasPng();
      }

      if (!dataUrl || dataUrl.length < 100) {
        dataUrl = generateFallbackCanvasPng();
      }

      const link = document.createElement("a");
      const safeName = (studentName || "student")
        .toLowerCase()
        .replace(/[^a-zа-яё0-9]+/gi, "-");
      link.download = `ege-literature-progress-${safeName}.png`;
      link.href = dataUrl;
      link.click();
      setDownloadNote("PNG-скриншот скачан! Можно отправлять учителю.");
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyText = async () => {
    const lines = [
      `📚 ОТЧЁТ ПО КАРТОТЕКЕ ЕГЭ ПО ЛИТЕРАТУРЕ`,
      `Ученик: ${studentName || "Ученик 11 класса"}`,
      teacherName ? `Учитель: ${teacherName}` : null,
      `Дата: ${todayFormatted}`,
      ``,
      `📊 Общий прогресс:`,
      `• Произведений проработано: ${completedWorksCount} из ${works.length} (${overallPercent}%)`,
      `• Карточек героев выписано: ${totalHeroesCount}`,
      `• Топонимов зафиксировано: ${totalToponymsCount}`,
      `• Вставных эпизодов отмечено: ${totalEpisodesCount}`,
      ``,
      `📖 Текущее произведение: № ${selectedWork.number}. ${selectedWork.author} «${selectedWork.title}»`,
      `• Герои (${currentWorkHeroes.length}): ${
        currentWorkHeroes.map((h) => h.name).join(", ") || "нет"
      }`,
      `• Топонимы (${currentWorkToponyms.length}): ${
        currentWorkToponyms.map((t) => t.name).join(", ") || "нет"
      }`,
      `• Вставные эпизоды (${currentWorkEpisodes.length}): ${
        currentWorkEpisodes.map((e) => e.title).join(", ") || "нет"
      }`,
    ].filter(Boolean);

    await navigator.clipboard.writeText(lines.join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto">
      <div className="relative w-full max-w-4xl rounded-2xl border border-[#D8CEBE] bg-[#FBF9F5] shadow-2xl overflow-hidden my-auto max-h-[94vh] flex flex-col">
        {/* Top Modal Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DDD0] bg-[#F4EFE6] px-5 py-3.5 shrink-0">
          <div className="flex items-center gap-2.5">
            <Camera className="w-5 h-5 text-[#7A2E34]" />
            <div>
              <h2 className="font-serif text-xl font-bold text-[#1E1B18]">
                Скриншот прогресса для учителя
              </h2>
              <p className="text-xs text-[#625A52]">
                Подпишите бланк и скачайте красивый PNG-отчёт
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyText}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8CEBE] bg-white px-3 py-2 text-xs font-medium text-[#3B352F] hover:bg-[#EFE9DF] cursor-pointer"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[#2E4A3E]" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copied ? "Скопировано" : "Текст в буфер"}
            </button>

            <button
              type="button"
              onClick={handleDownloadScreenshot}
              disabled={downloading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#7A2E34] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#642328] disabled:opacity-60 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {downloading ? "Готовим PNG..." : "Скачать скрин (PNG)"}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[#625A52] hover:bg-[#E7DFD2] cursor-pointer"
              aria-label="Закрыть"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Name Inputs Bar */}
        <div className="flex flex-wrap items-end gap-3 border-b border-[#E5DDD0] bg-white px-5 py-3 shrink-0">
          <div className="flex-1 min-w-[180px]">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#625A52] mb-1">
              Имя и фамилия ученика
            </label>
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="w-full rounded-lg border border-[#D8CEBE] bg-[#FBF9F5] px-3 py-1.5 text-xs text-[#1E1B18] focus:border-[#7A2E34] focus:outline-none"
            />
          </div>
          <div className="flex-1 min-w-[180px]">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#625A52] mb-1">
              Учитель (необязательно)
            </label>
            <input
              type="text"
              value={teacherName}
              onChange={(e) => setTeacherName(e.target.value)}
              placeholder="Напр., Елена Сергеевна"
              className="w-full rounded-lg border border-[#D8CEBE] bg-[#FBF9F5] px-3 py-1.5 text-xs text-[#1E1B18] focus:border-[#7A2E34] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={handleSaveNames}
            disabled={savingProfile}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E4A3E]/30 bg-[#2E4A3E]/10 px-3 py-1.5 text-xs font-semibold text-[#2E4A3E] hover:bg-[#2E4A3E]/15 cursor-pointer"
          >
            <UserCheck className="w-3.5 h-3.5" />
            {savingProfile ? "Сохранение..." : "Сохранить подпись"}
          </button>
          {downloadNote && (
            <span className="text-xs font-medium text-[#2E4A3E]">
              {downloadNote}
            </span>
          )}
        </div>

        {/* Printable / Capturable Certificate Area */}
        <div className="overflow-y-auto p-4 sm:p-6 bg-[#EFEAE0] flex-1">
          <div
            ref={reportRef}
            style={{ backgroundColor: "#FBF9F5", color: "#1E1B18" }}
            className="mx-auto max-w-3xl rounded-xl border-2 border-[#7A2E34]/60 p-6 sm:p-8 shadow-md space-y-6"
          >
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DFD5C5] pb-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#7A2E34]">
                  ЕГЭ по литературе · 28 произведений
                </p>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E1B18] mt-1">
                  Лист читательского прогресса
                </h3>
                <p className="text-sm text-[#574F47] mt-1">
                  Ученик: <strong className="text-[#1E1B18]">{studentName || "Ученик 11 класса"}</strong>
                  {teacherName ? ` · Учитель: ${teacherName}` : ""}
                </p>
              </div>
              <div className="text-right">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-[#2E4A3E]/30 bg-[#2E4A3E]/10 px-3 py-1 text-xs font-bold text-[#2E4A3E]">
                  <Award className="w-4 h-4" />
                  <span>{overallPercent}% пройдено</span>
                </div>
                <p className="text-xs text-[#625A52] mt-1.5">{todayFormatted}</p>
              </div>
            </div>

            {/* 4 Key Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-[#DFD5C5] bg-[#F4EFE6] p-3">
                <div className="font-serif text-2xl font-bold text-[#7A2E34]">
                  {completedWorksCount} / {works.length}
                </div>
                <div className="text-[11px] text-[#574F47]">
                  Произведений закрыто
                </div>
              </div>
              <div className="rounded-xl border border-[#DFD5C5] bg-[#F4EFE6] p-3">
                <div className="font-serif text-2xl font-bold text-[#1E1B18]">
                  {totalHeroesCount}
                </div>
                <div className="text-[11px] text-[#574F47]">
                  Карточек героев
                </div>
              </div>
              <div className="rounded-xl border border-[#DFD5C5] bg-[#F4EFE6] p-3">
                <div className="font-serif text-2xl font-bold text-[#2E4A3E]">
                  {totalToponymsCount}
                </div>
                <div className="text-[11px] text-[#574F47]">
                  Топонимов в текстах
                </div>
              </div>
              <div className="rounded-xl border border-[#DFD5C5] bg-[#F4EFE6] p-3">
                <div className="font-serif text-2xl font-bold text-[#8A6220]">
                  {totalEpisodesCount}
                </div>
                <div className="text-[11px] text-[#574F47]">
                  Вставных эпизодов
                </div>
              </div>
            </div>

            {/* 28 Works Grid */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#625A52] mb-2.5">
                Карта освоения списка (28 произведений)
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {works.map((w) => {
                  const hCount = heroes.filter((h) => h.workId === w.id).length;
                  const tCount = toponyms.filter((t) => t.workId === w.id).length;
                  return (
                    <div
                      key={w.id}
                      className={`rounded-lg border px-2.5 py-1.5 text-[11px] flex items-center justify-between gap-1 ${
                        w.isCompleted
                          ? "border-[#2E4A3E]/40 bg-[#E9EFEA] text-[#1E352A]"
                          : hCount > 0 || tCount > 0
                          ? "border-[#B8860B]/40 bg-[#FAF4E6] text-[#4A3B17]"
                          : "border-[#E5DDD0] bg-white text-[#625A52]"
                      }`}
                    >
                      <span className="truncate font-medium">
                        {w.number}. {w.title}
                      </span>
                      <span className="shrink-0 font-bold">
                        {w.isCompleted ? "✓" : hCount > 0 ? `${hCount}г` : "—"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Current Work Breakdown */}
            <div className="rounded-xl border border-[#DFD5C5] bg-white p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-[#EFE9DF] pb-2">
                <h4 className="font-serif text-lg font-bold text-[#1E1B18]">
                  Фокус отчёта: № {selectedWork.number}. {selectedWork.author} «
                  {selectedWork.title}»
                </h4>
                <span className="text-xs font-medium text-[#7A2E34]">
                  {selectedWork.pages} стр.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <div className="font-bold text-[#7A2E34] mb-1">
                    Выписанные герои ({currentWorkHeroes.length})
                  </div>
                  {currentWorkHeroes.length > 0 ? (
                    <ul className="space-y-0.5 text-[#3B352F]">
                      {currentWorkHeroes.map((h) => (
                        <li key={h.id}>
                          • {h.name}
                          {h.socialEstate ? ` (${h.socialEstate})` : ""}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[#8E8478]">Карточки пока не заполнены</p>
                  )}
                </div>

                <div>
                  <div className="font-bold text-[#2E4A3E] mb-1">
                    Топонимы ({currentWorkToponyms.length})
                  </div>
                  {currentWorkToponyms.length > 0 ? (
                    <ul className="space-y-0.5 text-[#3B352F]">
                      {currentWorkToponyms.map((t) => (
                        <li key={t.id}>
                          • {t.name}{" "}
                          <span className="text-[#7D7368]">
                            (
                            {t.category === "city"
                              ? "город"
                              : t.category === "estate"
                              ? "имение"
                              : t.category === "village"
                              ? "село"
                              : "река"}
                            )
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[#8E8478]">Топонимы пока не отмечены</p>
                  )}
                </div>

                <div>
                  <div className="font-bold text-[#8A6220] mb-1">
                    Вставные эпизоды ({currentWorkEpisodes.length})
                  </div>
                  {currentWorkEpisodes.length > 0 ? (
                    <ul className="space-y-0.5 text-[#3B352F]">
                      {currentWorkEpisodes.map((ep) => (
                        <li key={ep.id}>• {ep.title}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[#8E8478]">Эпизоды пока не зафиксированы</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
