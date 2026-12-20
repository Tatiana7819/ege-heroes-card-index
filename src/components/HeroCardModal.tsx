"use client";

import React, { useState } from "react";
import { X, Sparkles, CheckCircle2, BookOpen, Users } from "lucide-react";
import type { HeroRow, WorkRow } from "@/db/schema";
import { SOCIAL_ESTATE_SUGGESTIONS } from "@/lib/literature-data";
import { HeroPortrait, PORTRAIT_OPTIONS } from "./LiteraryIllustrations";

interface HeroCardModalProps {
  work: WorkRow;
  existingHero: HeroRow | null;
  initialName?: string;
  allHeroes: HeroRow[];
  allWorks: WorkRow[];
  onClose: () => void;
  onSave: (payload: {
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
  }) => Promise<void>;
}

export function HeroCardModal({
  work,
  existingHero,
  initialName = "",
  allHeroes,
  allWorks,
  onClose,
  onSave,
}: HeroCardModalProps) {
  const [name, setName] = useState(existingHero?.name ?? initialName);
  const [socialEstate, setSocialEstate] = useState(
    existingHero?.socialEstate ?? ""
  );
  const [occupation, setOccupation] = useState(existingHero?.occupation ?? "");
  const [socialConnections, setSocialConnections] = useState(
    existingHero?.socialConnections ?? ""
  );
  const [qualities, setQualities] = useState(existingHero?.qualities ?? "");
  const [textFacts, setTextFacts] = useState(existingHero?.textFacts ?? "");
  const [compareWith, setCompareWith] = useState(
    existingHero?.compareWith ?? ""
  );
  const [portraitKey, setPortraitKey] = useState(
    existingHero?.portraitKey ?? "auto"
  );
  const [isCompleted, setIsCompleted] = useState(
    existingHero?.isCompleted ?? false
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const filledFieldsCount = [
    name,
    socialEstate,
    occupation,
    socialConnections,
    qualities,
    textFacts,
    compareWith,
  ].filter((v) => v.trim().length > 0).length;

  const workById = new Map(allWorks.map((w) => [w.id, w]));
  const otherHeroesForCompare = allHeroes
    .filter((h) => h.id !== existingHero?.id)
    .slice(0, 8);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Укажите имя героя (пункт 1).");
      return;
    }
    setError("");
    setSaving(true);
    try {
      const autoComplete = isCompleted || filledFieldsCount === 7;
      await onSave({
        id: existingHero?.id,
        workId: work.id,
        name: name.trim(),
        socialEstate,
        occupation,
        socialConnections,
        qualities,
        textFacts,
        compareWith,
        portraitKey,
        isCompleted: autoComplete,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Ошибка сохранения карточки"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto">
      <div className="relative w-full max-w-3xl rounded-2xl border border-[#D8CEBE] bg-[#FBF9F5] shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#E5DDD0] bg-[#F4EFE6] px-5 py-4 shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <HeroPortrait
              portraitKey={portraitKey}
              workIllustrationKey={work.illustrationKey}
              heroName={name}
              socialEstate={socialEstate}
              size={56}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-medium text-[#7A2E34]">
                <BookOpen className="w-3.5 h-3.5" />
                <span className="truncate">
                  № {work.number}. {work.author} «{work.title}»
                </span>
              </div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#1E1B18] leading-tight">
                {existingHero ? "Редактировать карточку героя" : "Новая карточка героя"}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-[#625A52] hover:bg-[#E7DFD2] hover:text-[#1E1B18] transition-colors cursor-pointer"
            aria-label="Закрыть окно"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="overflow-y-auto px-5 py-5 space-y-5 flex-1"
        >
          {/* Progress Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5DDD0] bg-white px-4 py-2.5">
            <div className="flex items-center gap-2 text-xs text-[#625A52]">
              <Sparkles className="w-4 h-4 text-[#B8860B]" />
              <span>
                Заполнено пунктов карточки:{" "}
                <strong className="text-[#1E1B18]">
                  {filledFieldsCount} из 7
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-[#625A52]">Иллюстрация образа:</label>
              <select
                value={portraitKey}
                onChange={(e) => setPortraitKey(e.target.value)}
                className="rounded-lg border border-[#D8CEBE] bg-[#FBF9F5] px-2.5 py-1 text-xs text-[#1E1B18] focus:border-[#7A2E34] focus:outline-none"
              >
                {PORTRAIT_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-[#7A2E34]/30 bg-[#7A2E34]/10 px-3.5 py-2 text-sm text-[#7A2E34]">
              {error}
            </div>
          )}

          {/* 1. ИМЯ */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#7A2E34]">
              1. Имя героя <span className="text-[#7A2E34]">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Полное имя, фамилия, отчество или прозвище в тексте..."
              className="w-full rounded-xl border border-[#D8CEBE] bg-white px-3.5 py-2.5 text-sm text-[#1E1B18] placeholder:text-[#9E9488] focus:border-[#7A2E34] focus:ring-2 focus:ring-[#7A2E34]/15 focus:outline-none"
              required
            />
            {work.keyHeroesHint && work.keyHeroesHint.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                <span className="text-[11px] text-[#625A52] mr-1 self-center">
                  Подсказка ЕГЭ:
                </span>
                {work.keyHeroesHint.map((hintName) => (
                  <button
                    key={hintName}
                    type="button"
                    onClick={() => setName(hintName)}
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] transition-colors cursor-pointer ${
                      name === hintName
                        ? "border-[#7A2E34] bg-[#7A2E34] text-white"
                        : "border-[#DFD5C5] bg-[#F4EFE6] text-[#4A4139] hover:border-[#7A2E34]/50"
                    }`}
                  >
                    {hintName}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 2. СОСЛОВИЕ & 3. РОД ДЕЯТЕЛЬНОСТИ */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#1E1B18]">
                2. Сословие
              </label>
              <input
                type="text"
                value={socialEstate}
                onChange={(e) => setSocialEstate(e.target.value)}
                placeholder="Дворянство, купечество, разночинцы..."
                className="w-full rounded-xl border border-[#D8CEBE] bg-white px-3.5 py-2.5 text-sm text-[#1E1B18] placeholder:text-[#9E9488] focus:border-[#7A2E34] focus:ring-2 focus:ring-[#7A2E34]/15 focus:outline-none"
              />
              <div className="flex flex-wrap gap-1">
                {SOCIAL_ESTATE_SUGGESTIONS.slice(0, 6).map((est) => (
                  <button
                    key={est}
                    type="button"
                    onClick={() => setSocialEstate(est)}
                    className="rounded-md border border-[#E5DDD0] bg-[#F4EFE6]/70 px-2 py-0.5 text-[11px] text-[#574F47] hover:bg-[#EAE1D3] cursor-pointer"
                  >
                    {est.split(" ")[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#1E1B18]">
                3. Род деятельности
              </label>
              <input
                type="text"
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                placeholder="Студент, земский врач, помещик, офицер..."
                className="w-full rounded-xl border border-[#D8CEBE] bg-white px-3.5 py-2.5 text-sm text-[#1E1B18] placeholder:text-[#9E9488] focus:border-[#7A2E34] focus:ring-2 focus:ring-[#7A2E34]/15 focus:outline-none"
              />
              <p className="text-[11px] text-[#7D7368]">
                Служба, профессия, социальная роль в произведении.
              </p>
            </div>
          </div>

          {/* 4. СОЦИАЛЬНЫЕ СВЯЗИ (СЕМЬЯ) */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#1E1B18]">
              4. Социальные связи (семья, окружение)
            </label>
            <textarea
              rows={2}
              value={socialConnections}
              onChange={(e) => setSocialConnections(e.target.value)}
              placeholder="Родители, супруг(а), дети, друзья, антагонисты, учителя..."
              className="w-full rounded-xl border border-[#D8CEBE] bg-white px-3.5 py-2 text-sm text-[#1E1B18] placeholder:text-[#9E9488] focus:border-[#7A2E34] focus:ring-2 focus:ring-[#7A2E34]/15 focus:outline-none resize-y"
            />
          </div>

          {/* 5. КАЧЕСТВА ГЕРОЯ */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#1E1B18]">
              5. Качества героя (характер и взгляды)
            </label>
            <textarea
              rows={2}
              value={qualities}
              onChange={(e) => setQualities(e.target.value)}
              placeholder="Ключевые черты характера, мировоззрение, сильные и противоречивые стороны..."
              className="w-full rounded-xl border border-[#D8CEBE] bg-white px-3.5 py-2 text-sm text-[#1E1B18] placeholder:text-[#9E9488] focus:border-[#7A2E34] focus:ring-2 focus:ring-[#7A2E34]/15 focus:outline-none resize-y"
            />
          </div>

          {/* 6. ФАКТЫ ИЗ ТЕКСТА (ЗНАЧИМЫЕ ПОСТУПКИ) */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#1E1B18]">
              6. Факты из текста (значимые поступки и детали)
            </label>
            <textarea
              rows={3}
              value={textFacts}
              onChange={(e) => setTextFacts(e.target.value)}
              placeholder="Какие конкретные поступки совершает герой? Ключевые сцены, важные цитаты и детали для аргументации на ЕГЭ..."
              className="w-full rounded-xl border border-[#D8CEBE] bg-white px-3.5 py-2 text-sm text-[#1E1B18] placeholder:text-[#9E9488] focus:border-[#7A2E34] focus:ring-2 focus:ring-[#7A2E34]/15 focus:outline-none resize-y"
            />
          </div>

          {/* 7. С КЕМ ИЗ ГЕРОЕВ СРАВНИТЬ? */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#2E4A3E]">
              7. С кем из героев сравнить? (для сопоставлений в ЕГЭ)
            </label>
            <textarea
              rows={2}
              value={compareWith}
              onChange={(e) => setCompareWith(e.target.value)}
              placeholder="Укажите героев из других (или этого же) произведений, сходства и различия..."
              className="w-full rounded-xl border border-[#D8CEBE] bg-white px-3.5 py-2 text-sm text-[#1E1B18] placeholder:text-[#9E9488] focus:border-[#2E4A3E] focus:ring-2 focus:ring-[#2E4A3E]/15 focus:outline-none resize-y"
            />
            {otherHeroesForCompare.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] text-[#625A52]">
                  <Users className="w-3 h-3" /> Добавить из картотеки:
                </span>
                {otherHeroesForCompare.map((oh) => {
                  const ohWork = workById.get(oh.workId);
                  const snippet = `${oh.name}${ohWork ? ` («${ohWork.title}»)` : ""}`;
                  return (
                    <button
                      key={oh.id}
                      type="button"
                      onClick={() =>
                        setCompareWith((prev) =>
                          prev.trim() ? `${prev.trim()}; ${snippet}` : snippet
                        )
                      }
                      className="rounded-full border border-[#2E4A3E]/25 bg-[#2E4A3E]/8 px-2.5 py-0.5 text-[11px] text-[#2E4A3E] hover:bg-[#2E4A3E]/15 cursor-pointer"
                    >
                      + {oh.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Victory Toggle */}
          <label className="flex items-center gap-3 rounded-xl border border-[#2E4A3E]/30 bg-[#2E4A3E]/6 px-4 py-3 cursor-pointer">
            <input
              type="checkbox"
              checked={isCompleted}
              onChange={(e) => setIsCompleted(e.target.checked)}
              className="h-4 w-4 rounded accent-[#2E4A3E]"
            />
            <div className="text-xs sm:text-sm text-[#1E1B18]">
              <span className="font-semibold text-[#2E4A3E]">
                Отметить карточку как полностью готовую
              </span>{" "}
              <span className="text-[#625A52]">
                (при заполнении всех 7 пунктов отмечается автоматически)
              </span>
            </div>
          </label>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-[#E5DDD0] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#D8CEBE] bg-white px-4 py-2 text-sm font-medium text-[#574F47] hover:bg-[#F4EFE6] cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#7A2E34] px-5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-[#642328] disabled:opacity-60 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              {saving ? "Сохранение..." : "Сохранить карточку"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
