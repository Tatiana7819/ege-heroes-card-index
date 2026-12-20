"use client";

import React, { useMemo, useState } from "react";
import confetti from "canvas-confetti";
import {
  BookOpen,
  CheckCircle2,
  Plus,
  Search,
  MapPin,
  Sparkles,
  Award,
  Camera,
  Pencil,
  Trash2,
  Bookmark,
  Menu,
  X,
  Compass,
  Layers,
  Users,
  PartyPopper,
} from "lucide-react";
import type {
  WorkRow,
  HeroRow,
  ToponymRow,
  InsertedEpisodeRow,
  StudentProfileRow,
} from "@/db/schema";
import {
  TOPONYM_CATEGORIES,
  MOTIVATING_REACTIONS,
  HERO_CARD_PRAISES,
} from "@/lib/literature-data";
import { HeroPortrait, WorkIllustration } from "./LiteraryIllustrations";
import { AmbientMusicPlayer } from "./AmbientMusicPlayer";
import { HeroCardModal } from "./HeroCardModal";
import { TeacherReportModal } from "./TeacherReportModal";

interface LiteratureWorkspaceProps {
  initialWorks: WorkRow[];
  initialHeroes: HeroRow[];
  initialToponyms: ToponymRow[];
  initialEpisodes: InsertedEpisodeRow[];
  initialProfile: StudentProfileRow;
}

type WorkspaceTab = "heroes" | "toponyms" | "episodes";
type WorkFilter = "all" | "completed" | "in_progress" | "unstarted";

export function LiteratureWorkspace({
  initialWorks,
  initialHeroes,
  initialToponyms,
  initialEpisodes,
  initialProfile,
}: LiteratureWorkspaceProps) {
  const [works, setWorks] = useState<WorkRow[]>(initialWorks);
  const [heroes, setHeroes] = useState<HeroRow[]>(initialHeroes);
  const [toponyms, setToponyms] = useState<ToponymRow[]>(initialToponyms);
  const [episodes, setEpisodes] =
    useState<InsertedEpisodeRow[]>(initialEpisodes);
  const [profile, setProfile] = useState<StudentProfileRow>(initialProfile);

  // Default to №9 «Гроза» or №1 if not found
  const defaultWork =
    initialWorks.find((w) => w.number === 9) ?? initialWorks[0];
  const [selectedWorkId, setSelectedWorkId] = useState<number>(
    defaultWork?.id ?? 1
  );
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("heroes");
  const [searchQuery, setSearchQuery] = useState("");
  const [workFilter, setWorkFilter] = useState<WorkFilter>("all");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Modals & notifications
  const [heroModalState, setHeroModalState] = useState<{
    open: boolean;
    hero: HeroRow | null;
    initialName?: string;
  }>({ open: false, hero: null });
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [toast, setToast] = useState<{
    title: string;
    message: string;
    stamp?: string;
  } | null>(null);

  // Toponym quick form
  const [topoCategory, setTopoCategory] = useState<
    "city" | "estate" | "village" | "river"
  >("city");
  const [topoName, setTopoName] = useState("");
  const [topoNote, setTopoNote] = useState("");
  const [addingTopo, setAddingTopo] = useState(false);

  // Episode quick form
  const [epTitle, setEpTitle] = useState("");
  const [epSignificance, setEpSignificance] = useState("");
  const [addingEp, setAddingEp] = useState(false);

  const selectedWork = useMemo(
    () => works.find((w) => w.id === selectedWorkId) ?? works[0],
    [works, selectedWorkId]
  );

  const workHeroes = useMemo(
    () => heroes.filter((h) => h.workId === selectedWork?.id),
    [heroes, selectedWork]
  );
  const workToponyms = useMemo(
    () => toponyms.filter((t) => t.workId === selectedWork?.id),
    [toponyms, selectedWork]
  );
  const workEpisodes = useMemo(
    () => episodes.filter((e) => e.workId === selectedWork?.id),
    [episodes, selectedWork]
  );

  const completedWorksCount = useMemo(
    () => works.filter((w) => w.isCompleted).length,
    [works]
  );

  const filteredWorks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return works.filter((w) => {
      if (q) {
        const matchText =
          w.title.toLowerCase().includes(q) ||
          w.author.toLowerCase().includes(q) ||
          String(w.number).includes(q);
        if (!matchText) return false;
      }
      const hasContent =
        heroes.some((h) => h.workId === w.id) ||
        toponyms.some((t) => t.workId === w.id) ||
        episodes.some((e) => e.workId === w.id);

      if (workFilter === "completed") return w.isCompleted;
      if (workFilter === "in_progress") return !w.isCompleted && hasContent;
      if (workFilter === "unstarted") return !w.isCompleted && !hasContent;
      return true;
    });
  }, [works, heroes, toponyms, episodes, searchQuery, workFilter]);

  const showMotivatingToast = (
    title: string,
    message: string,
    stamp?: string,
    withConfetti = false
  ) => {
    setToast({ title, message, stamp });
    if (withConfetti) {
      try {
        confetti({
          particleCount: 65,
          spread: 60,
          origin: { y: 0.7 },
          colors: ["#7A2E34", "#2E4A3E", "#B8860B", "#E8C68E"],
        });
      } catch {
        // Ignore if confetti unavailable in headless environment
      }
    }
    setTimeout(() => {
      setToast((prev) => (prev?.title === title ? null : prev));
    }, 6000);
  };

  // Save Hero (create or update)
  const handleSaveHero = async (payload: {
    id?: number;
    workId: number;
    name: string;
    socialEstate: string;
    occupation: string;
    socialConnections: string;
    qualities: string;
    textFacts: string;
    compareWith: string;
    portraitKey: string;
    isCompleted: boolean;
  }) => {
    if (payload.id) {
      const res = await fetch(`/api/heroes/${payload.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Не удалось обновить карточку");
      const data = await res.json();
      setHeroes((prev) =>
        prev.map((h) => (h.id === payload.id ? data.hero : h))
      );
      if (data.hero.isCompleted) {
        const praise =
          HERO_CARD_PRAISES[data.hero.id % HERO_CARD_PRAISES.length];
        showMotivatingToast(
          `Карточка «${data.hero.name}» обновлена!`,
          praise,
          undefined,
          false
        );
      }
    } else {
      const res = await fetch("/api/heroes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Не удалось создать карточку");
      const data = await res.json();
      setHeroes((prev) => [...prev, data.hero]);
      const praise =
        HERO_CARD_PRAISES[data.hero.id % HERO_CARD_PRAISES.length];
      showMotivatingToast(
        `Герой «${data.hero.name}» добавлен в картотеку!`,
        praise,
        "НОВАЯ КАРТОЧКА",
        data.hero.isCompleted
      );
    }
  };

  const handleDeleteHero = async (hero: HeroRow) => {
    const res = await fetch(`/api/heroes/${hero.id}`, { method: "DELETE" });
    if (res.ok) {
      setHeroes((prev) => prev.filter((h) => h.id !== hero.id));
    }
  };

  const handleToggleHeroVerify = async (hero: HeroRow) => {
    const nextState = !hero.isCompleted;
    const res = await fetch(`/api/heroes/${hero.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...hero,
        isCompleted: nextState,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setHeroes((prev) => prev.map((h) => (h.id === hero.id ? data.hero : h)));
      if (nextState) {
        const praise = HERO_CARD_PRAISES[hero.id % HERO_CARD_PRAISES.length];
        showMotivatingToast(
          `Победа! Герой «${hero.name}» проработан`,
          praise,
          "ГОТОВО К ЕГЭ",
          true
        );
      }
    }
  };

  // Toggle Work Victory / Completion
  const handleToggleWorkVictory = async (work: WorkRow) => {
    const nextCompleted = !work.isCompleted;
    const reaction =
      MOTIVATING_REACTIONS[(work.number - 1) % MOTIVATING_REACTIONS.length];

    const res = await fetch(`/api/works/${work.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        isCompleted: nextCompleted,
        victoryReaction: nextCompleted ? reaction.quote : null,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setWorks((prev) => prev.map((w) => (w.id === work.id ? data.work : w)));
      if (nextCompleted) {
        showMotivatingToast(
          `Победа! Произведение № ${work.number} «${work.title}» проработано!`,
          reaction.quote,
          reaction.stamp,
          true
        );
      }
    }
  };

  // Add Toponym
  const handleAddToponym = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topoName.trim() || !selectedWork) return;
    setAddingTopo(true);
    try {
      const res = await fetch("/api/toponyms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workId: selectedWork.id,
          category: topoCategory,
          name: topoName.trim(),
          note: topoNote.trim(),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setToponyms((prev) => [...prev, data.toponym]);
        setTopoName("");
        setTopoNote("");
      }
    } finally {
      setAddingTopo(false);
    }
  };

  const handleDeleteToponym = async (id: number) => {
    const res = await fetch(`/api/toponyms/${id}`, { method: "DELETE" });
    if (res.ok) {
      setToponyms((prev) => prev.filter((t) => t.id !== id));
    }
  };

  // Add Inserted Episode
  const handleAddEpisode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!epTitle.trim() || !selectedWork) return;
    setAddingEp(true);
    try {
      const res = await fetch("/api/episodes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workId: selectedWork.id,
          title: epTitle.trim(),
          significance: epSignificance.trim(),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setEpisodes((prev) => [...prev, data.episode]);
        setEpTitle("");
        setEpSignificance("");
      }
    } finally {
      setAddingEp(false);
    }
  };

  const handleDeleteEpisode = async (id: number) => {
    const res = await fetch(`/api/episodes/${id}`, { method: "DELETE" });
    if (res.ok) {
      setEpisodes((prev) => prev.filter((ep) => ep.id !== id));
    }
  };

  // Update profile
  const handleUpdateProfile = async (payload: {
    studentName: string;
    teacherName: string;
    goalNote: string;
  }) => {
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      setProfile(data.profile);
    }
  };

  // Check if a recommended hero name is already extracted
  const isHintHeroExtracted = (hintName: string) => {
    const firstWord = hintName
      .toLowerCase()
      .replace(/\(.*?\)/g, "")
      .trim()
      .split(/\s+/)[0];
    return workHeroes.some((h) => {
      const hn = h.name.toLowerCase();
      return (
        hn === hintName.toLowerCase() ||
        (firstWord.length > 2 && hn.includes(firstWord))
      );
    });
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-3.5 border-b border-[#E5DDD0] space-y-2.5 bg-[#F4EFE6]/70">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-[#625A52]">
            Список литературы (28)
          </span>
          <span className="rounded-full bg-[#7A2E34]/10 px-2 py-0.5 text-[11px] font-bold text-[#7A2E34]">
            {completedWorksCount}/28
          </span>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#8E8478] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Поиск по автору или названию..."
            className="w-full rounded-lg border border-[#D8CEBE] bg-white pl-8 pr-3 py-1.5 text-xs text-[#1E1B18] placeholder:text-[#9E9488] focus:border-[#7A2E34] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-4 gap-1">
          {[
            { id: "all", label: "Все" },
            { id: "completed", label: "Готово" },
            { id: "in_progress", label: "В работе" },
            { id: "unstarted", label: "Новые" },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setWorkFilter(f.id as WorkFilter)}
              className={`rounded-md py-1 text-[10px] font-semibold transition-colors cursor-pointer ${
                workFilter === f.id
                  ? "bg-[#1E1B18] text-[#FBF9F5]"
                  : "bg-white text-[#625A52] hover:bg-[#EAE1D3]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {filteredWorks.map((w) => {
          const isSelected = w.id === selectedWork?.id;
          const hCount = heroes.filter((h) => h.workId === w.id).length;
          const tCount = toponyms.filter((t) => t.workId === w.id).length;
          const eCount = episodes.filter((e) => e.workId === w.id).length;

          return (
            <button
              key={w.id}
              type="button"
              onClick={() => {
                setSelectedWorkId(w.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left rounded-xl px-3 py-2.5 transition-all border cursor-pointer flex items-start gap-2.5 ${
                isSelected
                  ? "border-[#7A2E34]/45 bg-[#7A2E34]/8 shadow-xs"
                  : "border-transparent hover:border-[#E5DDD0] hover:bg-white/80"
              }`}
            >
              <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                  w.isCompleted
                    ? "bg-[#2E4A3E] text-white"
                    : isSelected
                    ? "bg-[#7A2E34] text-white"
                    : "bg-[#EAE1D3] text-[#4A4139]"
                }`}
              >
                {w.isCompleted ? "✓" : w.number}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-medium text-[#625A52] truncate">
                    {w.author}
                  </span>
                  <span className="shrink-0 text-[10px] font-semibold text-[#A35E24]">
                    {w.pages} стр.
                  </span>
                </div>
                <div
                  className={`font-serif text-[15px] font-bold leading-snug truncate ${
                    isSelected ? "text-[#7A2E34]" : "text-[#1E1B18]"
                  }`}
                >
                  «{w.title}»
                </div>

                {(hCount > 0 || tCount > 0 || eCount > 0) && (
                  <div className="mt-1 flex items-center gap-2 text-[10px] text-[#625A52]">
                    {hCount > 0 && <span>👤 {hCount}</span>}
                    {tCount > 0 && <span>📍 {tCount}</span>}
                    {eCount > 0 && <span>📑 {eCount}</span>}
                  </div>
                )}
              </div>
            </button>
          );
        })}

        {filteredWorks.length === 0 && (
          <div className="p-6 text-center text-xs text-[#7D7368]">
            Произведения по фильтру не найдены.
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1E1B18]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E5DDD0] bg-[#FBF9F5]/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden rounded-lg border border-[#D8CEBE] bg-white p-2 text-[#1E1B18] cursor-pointer"
              aria-label="Открыть список произведений"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#7A2E34] text-[#FBF9F5] shadow-xs">
              <BookOpen className="w-4 h-4" />
            </div>

            <div className="min-w-0">
              <h1 className="font-serif text-lg sm:text-xl font-bold text-[#1E1B18] leading-none truncate">
                Картотека героев ЕГЭ
              </h1>
              <p className="text-[11px] text-[#625A52] mt-0.5 truncate">
                28 произведений · герои, топонимы, вставные эпизоды
              </p>
            </div>
          </div>

          {/* Center Overall Progress */}
          <div className="hidden md:flex items-center gap-4 flex-1 max-w-sm mx-4">
            <div className="w-full">
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="font-medium text-[#574F47]">
                  Общий прогресс: <strong>{completedWorksCount}</strong> / 28
                </span>
                <span className="font-semibold text-[#2E4A3E]">
                  {heroes.length} карточек · {toponyms.length} топонимов
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#EAE1D3] overflow-hidden">
                <div
                  className="h-full rounded-full bg-linear-to-r from-[#7A2E34] to-[#2E4A3E] transition-all duration-500"
                  style={{
                    width: `${Math.max(
                      4,
                      Math.round((completedWorksCount / 28) * 100)
                    )}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Right Controls: Music Toggle & Teacher Screenshot */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <AmbientMusicPlayer />

            <button
              type="button"
              onClick={() => setReportModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#7A2E34] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-[#642328] transition-colors cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Скриншот учителю</span>
              <span className="sm:hidden">Отчёт</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-[#FBF9F5] h-full shadow-2xl border-r border-[#D8CEBE] flex flex-col z-10">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#E5DDD0]">
              <span className="font-serif text-lg font-bold">
                Список литературы
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[#EFE9DF]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              {renderSidebarContent()}
            </div>
          </div>
        </div>
      )}

      {/* Main Split Layout */}
      <div className="mx-auto max-w-[1440px] w-full flex-1 flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-80 xl:w-88 shrink-0 border-r border-[#E5DDD0] bg-[#FAF7F0] h-[calc(100vh-4rem)] sticky top-16">
          {renderSidebarContent()}
        </aside>

        {/* Main Workspace Canvas */}
        {selectedWork && (
          <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
            {/* Work Editorial Banner */}
            <section className="rounded-2xl border border-[#DFD5C5] bg-white shadow-xs overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-12">
                {/* Bookplate Illustration */}
                <div className="md:col-span-4 lg:col-span-3 p-4 bg-[#F6F2EA] border-b md:border-b-0 md:border-r border-[#E5DDD0] flex items-center justify-center">
                  <div className="w-full max-w-[240px] aspect-4/3 md:aspect-3/4">
                    <WorkIllustration
                      illustrationKey={selectedWork.illustrationKey}
                      title={selectedWork.title}
                    />
                  </div>
                </div>

                {/* Metadata & Victory Action */}
                <div className="md:col-span-8 lg:col-span-9 p-5 sm:p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#7A2E34] px-2.5 py-0.5 text-[11px] font-bold text-white">
                          № {selectedWork.number} из 28
                        </span>
                        <span className="rounded-full border border-[#DFD5C5] bg-[#FBF9F5] px-2.5 py-0.5 text-[11px] font-medium text-[#574F47]">
                          {selectedWork.epoch}
                        </span>
                        <span className="rounded-full border border-[#DFD5C5] bg-[#FBF9F5] px-2.5 py-0.5 text-[11px] font-medium text-[#574F47]">
                          {selectedWork.genre}
                        </span>
                        <span className="rounded-full bg-[#A35E24]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#A35E24]">
                          {selectedWork.pages} стр.
                        </span>
                      </div>

                      {/* Victory Button */}
                      <button
                        type="button"
                        onClick={() => handleToggleWorkVictory(selectedWork)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                          selectedWork.isCompleted
                            ? "bg-[#2E4A3E] text-white shadow-xs hover:bg-[#233A30]"
                            : "border border-[#2E4A3E]/40 bg-[#2E4A3E]/8 text-[#2E4A3E] hover:bg-[#2E4A3E]/15"
                        }`}
                      >
                        <Award className="w-4 h-4" />
                        {selectedWork.isCompleted
                          ? "Победа отмечена! ✓"
                          : "Отметить победу по произведению"}
                      </button>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-[#625A52]">
                        {selectedWork.author}
                      </p>
                      <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E1B18] leading-tight">
                        «{selectedWork.title}»
                      </h2>
                    </div>

                    {selectedWork.isCompleted && selectedWork.victoryReaction && (
                      <div className="rounded-xl border border-[#2E4A3E]/30 bg-[#E9EFEA]/70 px-3.5 py-2.5 flex items-start gap-2.5">
                        <PartyPopper className="w-4 h-4 text-[#2E4A3E] shrink-0 mt-0.5" />
                        <p className="text-xs italic text-[#1E352A]">
                          {selectedWork.victoryReaction}
                        </p>
                      </div>
                    )}

                    {/* Methodological Hero Checklist for ЕГЭ */}
                    <div className="pt-1">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#625A52] mb-2">
                        <Users className="w-3.5 h-3.5 text-[#7A2E34]" />
                        <span>
                          Кого выписать из произведения для ЕГЭ (нажмите, чтобы
                          создать карточку):
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedWork.keyHeroesHint.map((hintName) => {
                          const done = isHintHeroExtracted(hintName);
                          return (
                            <button
                              key={hintName}
                              type="button"
                              onClick={() => {
                                if (!done) {
                                  setActiveTab("heroes");
                                  setHeroModalState({
                                    open: true,
                                    hero: null,
                                    initialName: hintName,
                                  });
                                } else {
                                  setActiveTab("heroes");
                                }
                              }}
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                                done
                                  ? "border-[#2E4A3E]/35 bg-[#E9EFEA] text-[#2E4A3E] font-medium"
                                  : "border-[#DFD5C5] bg-[#FBF9F5] text-[#4A4139] hover:border-[#7A2E34] hover:text-[#7A2E34]"
                              }`}
                            >
                              {done ? (
                                <CheckCircle2 className="w-3 h-3" />
                              ) : (
                                <Plus className="w-3 h-3" />
                              )}
                              <span>{hintName}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 3 Section Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DFD5C5] pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("heroes")}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                    activeTab === "heroes"
                      ? "bg-[#1E1B18] text-[#FBF9F5] shadow-xs"
                      : "bg-white border border-[#DFD5C5] text-[#574F47] hover:bg-[#F4EFE6]"
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Карточки героев</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      activeTab === "heroes"
                        ? "bg-white/20 text-white"
                        : "bg-[#F4EFE6] text-[#1E1B18]"
                    }`}
                  >
                    {workHeroes.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("toponyms")}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                    activeTab === "toponyms"
                      ? "bg-[#1E1B18] text-[#FBF9F5] shadow-xs"
                      : "bg-white border border-[#DFD5C5] text-[#574F47] hover:bg-[#F4EFE6]"
                  }`}
                >
                  <Compass className="w-4 h-4" />
                  <span>Топонимы в тексте (4 вида)</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      activeTab === "toponyms"
                        ? "bg-white/20 text-white"
                        : "bg-[#F4EFE6] text-[#1E1B18]"
                    }`}
                  >
                    {workToponyms.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("episodes")}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                    activeTab === "episodes"
                      ? "bg-[#1E1B18] text-[#FBF9F5] shadow-xs"
                      : "bg-white border border-[#DFD5C5] text-[#574F47] hover:bg-[#F4EFE6]"
                  }`}
                >
                  <Layers className="w-4 h-4" />
                  <span>Вставные эпизоды</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      activeTab === "episodes"
                        ? "bg-white/20 text-white"
                        : "bg-[#F4EFE6] text-[#1E1B18]"
                    }`}
                  >
                    {workEpisodes.length}
                  </span>
                </button>
              </div>

              {activeTab === "heroes" && (
                <button
                  type="button"
                  onClick={() =>
                    setHeroModalState({ open: true, hero: null, initialName: "" })
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#7A2E34] px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-[#642328] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Создать карточку героя</span>
                </button>
              )}
            </div>

            {/* TAB 1: CHARACTER CARDS */}
            {activeTab === "heroes" && (
              <div className="space-y-4">
                {workHeroes.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#D5CBB9] bg-white/70 p-10 text-center space-y-3">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F4EFE6] text-[#7A2E34]">
                      <Bookmark className="w-6 h-6" />
                    </div>
                    <h3 className="font-serif text-2xl font-bold text-[#1E1B18]">
                      Карточки героев для «{selectedWork.title}» пока не
                      составлены
                    </h3>
                    <p className="mx-auto max-w-lg text-sm text-[#625A52]">
                      Выпишите каждого героя по 7 критериям ЕГЭ: имя, сословие,
                      род деятельности, семья, качества, факты из текста и с кем
                      сравнить. Нажмите на имя героя в подсказке выше или
                      создайте новую карточку.
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setHeroModalState({
                          open: true,
                          hero: null,
                          initialName: selectedWork.keyHeroesHint[0] ?? "",
                        })
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-[#7A2E34] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#642328] cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Выписать первого героя</span>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                    {workHeroes.map((hero) => (
                      <article
                        key={hero.id}
                        className={`rounded-2xl border bg-white shadow-xs transition-all overflow-hidden flex flex-col ${
                          hero.isCompleted
                            ? "border-[#2E4A3E]/40"
                            : "border-[#DFD5C5]"
                        }`}
                      >
                        {/* Card Top */}
                        <div className="flex items-start justify-between gap-3 border-b border-[#EFE9DF] bg-[#FAF7F0] px-5 py-4">
                          <div className="flex items-center gap-3.5 min-w-0">
                            <HeroPortrait
                              portraitKey={hero.portraitKey}
                              workIllustrationKey={selectedWork.illustrationKey}
                              heroName={hero.name}
                              socialEstate={hero.socialEstate}
                              size={58}
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A2E34]">
                                  1. Имя героя
                                </span>
                                {hero.isCompleted && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#2E4A3E]/12 px-2 py-0.5 text-[10px] font-bold text-[#2E4A3E]">
                                    <CheckCircle2 className="w-3 h-3" />
                                    Готово
                                  </span>
                                )}
                              </div>
                              <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#1E1B18] leading-snug">
                                {hero.name}
                              </h3>
                              {hero.socialEstate && (
                                <p className="text-xs font-medium text-[#625A52]">
                                  <span className="text-[#8E8478]">
                                    2. Сословие:
                                  </span>{" "}
                                  {hero.socialEstate}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleToggleHeroVerify(hero)}
                              title={
                                hero.isCompleted
                                  ? "Снять отметку готовности"
                                  : "Отметить победу по карточке"
                              }
                              className={`rounded-lg p-1.5 transition-colors cursor-pointer ${
                                hero.isCompleted
                                  ? "bg-[#2E4A3E] text-white"
                                  : "text-[#625A52] hover:bg-[#E9EFEA] hover:text-[#2E4A3E]"
                              }`}
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setHeroModalState({ open: true, hero })
                              }
                              title="Редактировать"
                              className="rounded-lg p-1.5 text-[#625A52] hover:bg-[#EAE1D3] hover:text-[#1E1B18] cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteHero(hero)}
                              title="Удалить карточку"
                              className="rounded-lg p-1.5 text-[#625A52] hover:bg-[#7A2E34]/10 hover:text-[#7A2E34] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* 7-field Card Body */}
                        <div className="p-5 space-y-3 text-sm flex-1">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="rounded-xl bg-[#FBF9F5] border border-[#EFE9DF] p-3">
                              <div className="text-[10px] font-bold uppercase tracking-wider text-[#625A52] mb-0.5">
                                2. Сословие
                              </div>
                              <p className="text-xs text-[#1E1B18]">
                                {hero.socialEstate || "Не указано"}
                              </p>
                            </div>
                            <div className="rounded-xl bg-[#FBF9F5] border border-[#EFE9DF] p-3">
                              <div className="text-[10px] font-bold uppercase tracking-wider text-[#625A52] mb-0.5">
                                3. Род деятельности
                              </div>
                              <p className="text-xs text-[#1E1B18]">
                                {hero.occupation || "Не указано"}
                              </p>
                            </div>
                          </div>

                          <div className="rounded-xl bg-[#FBF9F5] border border-[#EFE9DF] p-3">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-[#625A52] mb-0.5">
                              4. Социальные связи (семья)
                            </div>
                            <p className="text-xs text-[#1E1B18] leading-relaxed">
                              {hero.socialConnections || "Не заполнено"}
                            </p>
                          </div>

                          <div className="rounded-xl bg-[#FBF9F5] border border-[#EFE9DF] p-3">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-[#625A52] mb-0.5">
                              5. Качества героя
                            </div>
                            <p className="text-xs text-[#1E1B18] leading-relaxed">
                              {hero.qualities || "Не заполнено"}
                            </p>
                          </div>

                          <div className="rounded-xl bg-[#FBF9F5] border border-[#EFE9DF] p-3">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-[#7A2E34] mb-0.5">
                              6. Факты из текста (значимые поступки)
                            </div>
                            <p className="text-xs text-[#1E1B18] leading-relaxed whitespace-pre-line">
                              {hero.textFacts || "Не заполнено"}
                            </p>
                          </div>

                          <div className="rounded-xl bg-[#E9EFEA]/55 border border-[#2E4A3E]/20 p-3">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-[#2E4A3E] mb-0.5">
                              7. С кем из героев сравнить?
                            </div>
                            <p className="text-xs text-[#1E352A] leading-relaxed">
                              {hero.compareWith ||
                                "Добавьте параллели для сопоставительных заданий ЕГЭ"}
                            </p>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: TOPONYMS */}
            {activeTab === "toponyms" && (
              <div className="space-y-5">
                {/* Methodological Hint */}
                <div className="rounded-2xl border border-[#DFD5C5] bg-[#F4EFE6] p-4 flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#7A2E34] shrink-0 mt-0.5" />
                  <div className="text-xs sm:text-sm space-y-1">
                    <div className="font-bold text-[#1E1B18]">
                      Методическая памятка по топонимам в «{selectedWork.title}»
                    </div>
                    <p className="text-[#4A4139]">{selectedWork.toponymHint}</p>
                  </div>
                </div>

                {/* Add Toponym Form */}
                <form
                  onSubmit={handleAddToponym}
                  className="rounded-2xl border border-[#DFD5C5] bg-white p-4 sm:p-5 shadow-xs space-y-3"
                >
                  <div className="text-xs font-bold uppercase tracking-wider text-[#1E1B18]">
                    Зафиксировать топоним из текста
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-3">
                      <select
                        value={topoCategory}
                        onChange={(e) =>
                          setTopoCategory(
                            e.target.value as
                              | "city"
                              | "estate"
                              | "village"
                              | "river"
                          )
                        }
                        className="w-full rounded-xl border border-[#D8CEBE] bg-[#FBF9F5] px-3 py-2 text-xs font-medium text-[#1E1B18] focus:border-[#7A2E34] focus:outline-none"
                      >
                        {TOPONYM_CATEGORIES.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-4">
                      <input
                        type="text"
                        value={topoName}
                        onChange={(e) => setTopoName(e.target.value)}
                        placeholder={
                          TOPONYM_CATEGORIES.find((c) => c.id === topoCategory)
                            ?.placeholder
                        }
                        className="w-full rounded-xl border border-[#D8CEBE] bg-white px-3 py-2 text-xs text-[#1E1B18] focus:border-[#7A2E34] focus:outline-none"
                        required
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <input
                        type="text"
                        value={topoNote}
                        onChange={(e) => setTopoNote(e.target.value)}
                        placeholder={
                          TOPONYM_CATEGORIES.find((c) => c.id === topoCategory)
                            ?.notePlaceholder
                        }
                        className="w-full rounded-xl border border-[#D8CEBE] bg-white px-3 py-2 text-xs text-[#1E1B18] focus:border-[#7A2E34] focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <button
                        type="submit"
                        disabled={addingTopo}
                        className="w-full inline-flex items-center justify-center gap-1 rounded-xl bg-[#7A2E34] px-3 py-2 text-xs font-semibold text-white hover:bg-[#642328] disabled:opacity-60 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Добавить
                      </button>
                    </div>
                  </div>
                </form>

                {/* 4 Toponym Category Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {TOPONYM_CATEGORIES.map((cat) => {
                    const items = workToponyms.filter(
                      (t) => t.category === cat.id
                    );
                    return (
                      <div
                        key={cat.id}
                        className="rounded-2xl border border-[#DFD5C5] bg-white p-4 shadow-xs space-y-3"
                      >
                        <div className="flex items-center justify-between border-b border-[#EFE9DF] pb-2">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${cat.color}`}
                          >
                            {cat.label}
                          </span>
                          <span className="text-xs font-medium text-[#625A52]">
                            {items.length}
                          </span>
                        </div>

                        {items.length === 0 ? (
                          <p className="text-xs text-[#8E8478] py-2">
                            Пока нет записей. Выпишите из текста произведения.
                          </p>
                        ) : (
                          <ul className="space-y-2">
                            {items.map((item) => (
                              <li
                                key={item.id}
                                className="flex items-start justify-between gap-2 rounded-xl bg-[#FBF9F5] border border-[#EFE9DF] px-3 py-2"
                              >
                                <div>
                                  <div className="text-sm font-semibold text-[#1E1B18]">
                                    {item.name}
                                  </div>
                                  {item.note && (
                                    <div className="text-xs text-[#625A52] mt-0.5">
                                      {item.note}
                                    </div>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteToponym(item.id)}
                                  className="rounded-md p-1 text-[#8E8478] hover:bg-[#7A2E34]/10 hover:text-[#7A2E34] cursor-pointer"
                                  aria-label="Удалить топоним"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: INSERTED EPISODES */}
            {activeTab === "episodes" && (
              <div className="space-y-5">
                {/* Methodological Hint */}
                <div className="rounded-2xl border border-[#DFD5C5] bg-[#F4EFE6] p-4 flex items-start gap-3">
                  <Layers className="w-5 h-5 text-[#8A6220] shrink-0 mt-0.5" />
                  <div className="text-xs sm:text-sm space-y-1">
                    <div className="font-bold text-[#1E1B18]">
                      Какие вставные эпизоды и внесюжетные элементы важно знать в
                      «{selectedWork.title}»
                    </div>
                    <p className="text-[#4A4139]">{selectedWork.episodeHint}</p>
                  </div>
                </div>

                {/* Add Episode Form */}
                <form
                  onSubmit={handleAddEpisode}
                  className="rounded-2xl border border-[#DFD5C5] bg-white p-4 sm:p-5 shadow-xs space-y-3"
                >
                  <div className="text-xs font-bold uppercase tracking-wider text-[#1E1B18]">
                    Зафиксировать вставной эпизод
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-5">
                      <input
                        type="text"
                        value={epTitle}
                        onChange={(e) => setEpTitle(e.target.value)}
                        placeholder="Название (напр., «Сон Обломова», «Повесть о капитане Копейкине»)"
                        className="w-full rounded-xl border border-[#D8CEBE] bg-white px-3 py-2 text-xs text-[#1E1B18] focus:border-[#7A2E34] focus:outline-none"
                        required
                      />
                    </div>
                    <div className="sm:col-span-5">
                      <input
                        type="text"
                        value={epSignificance}
                        onChange={(e) => setEpSignificance(e.target.value)}
                        placeholder="Роль в композиции и смысл для ЕГЭ..."
                        className="w-full rounded-xl border border-[#D8CEBE] bg-white px-3 py-2 text-xs text-[#1E1B18] focus:border-[#7A2E34] focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <button
                        type="submit"
                        disabled={addingEp}
                        className="w-full inline-flex items-center justify-center gap-1 rounded-xl bg-[#7A2E34] px-3 py-2 text-xs font-semibold text-white hover:bg-[#642328] disabled:opacity-60 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Добавить
                      </button>
                    </div>
                  </div>
                </form>

                {/* Episodes List */}
                {workEpisodes.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#D5CBB9] bg-white/70 p-8 text-center text-sm text-[#625A52]">
                    Вставные эпизоды для этого произведения пока не добавлены.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {workEpisodes.map((ep, idx) => (
                      <div
                        key={ep.id}
                        className="rounded-2xl border border-[#DFD5C5] bg-white p-4 shadow-xs flex items-start justify-between gap-4"
                      >
                        <div className="flex items-start gap-3">
                          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#8A6220]/15 text-xs font-bold text-[#8A6220]">
                            {idx + 1}
                          </span>
                          <div>
                            <h4 className="font-serif text-lg font-bold text-[#1E1B18]">
                              {ep.title}
                            </h4>
                            {ep.significance && (
                              <p className="text-xs sm:text-sm text-[#4A4139] mt-1 leading-relaxed">
                                {ep.significance}
                              </p>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteEpisode(ep.id)}
                          className="rounded-lg p-1.5 text-[#8E8478] hover:bg-[#7A2E34]/10 hover:text-[#7A2E34] cursor-pointer"
                          aria-label="Удалить эпизод"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </main>
        )}
      </div>

      {/* Motivating Victory Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl border-2 border-[#2E4A3E] bg-[#FBF9F5] p-4 shadow-2xl animate-in fade-in slide-in-from-bottom-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2E4A3E] text-white">
                <Award className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                {toast.stamp && (
                  <span className="inline-block rounded-md border border-[#7A2E34]/40 bg-[#7A2E34]/10 px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#7A2E34]">
                    {toast.stamp}
                  </span>
                )}
                <h4 className="font-serif text-base font-bold text-[#1E1B18]">
                  {toast.title}
                </h4>
                <p className="text-xs text-[#4A4139] leading-relaxed">
                  {toast.message}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-[#8E8478] hover:text-[#1E1B18] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Hero Card Modal */}
      {heroModalState.open && selectedWork && (
        <HeroCardModal
          work={selectedWork}
          existingHero={heroModalState.hero}
          initialName={heroModalState.initialName}
          allHeroes={heroes}
          allWorks={works}
          onClose={() => setHeroModalState({ open: false, hero: null })}
          onSave={handleSaveHero}
        />
      )}

      {/* Teacher Report Screenshot Modal */}
      {reportModalOpen && selectedWork && (
        <TeacherReportModal
          works={works}
          heroes={heroes}
          toponyms={toponyms}
          episodes={episodes}
          selectedWork={selectedWork}
          profile={profile}
          onUpdateProfile={handleUpdateProfile}
          onClose={() => setReportModalOpen(false)}
        />
      )}
    </div>
  );
}
