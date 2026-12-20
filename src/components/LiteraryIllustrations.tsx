"use client";

import React from "react";

export const PORTRAIT_OPTIONS = [
  { key: "auto", label: "Автоподбор по образу" },
  { key: "noble-man", label: "Дворянин / Офицер" },
  { key: "noble-lady", label: "Барышня / Дворянка" },
  { key: "volga-heroine", label: "Героиня в платке (Волга)" },
  { key: "prince-warrior", label: "Князь / Дружинник" },
  { key: "petersburg-thinker", label: "Петербургский мыслитель" },
  { key: "raznochinets", label: "Разночинец / Нигилист" },
  { key: "merchant", label: "Купец / Чиновник" },
  { key: "folk-seeker", label: "Народный правдоискатель" },
  { key: "cossack", label: "Казак / Степной герой" },
  { key: "silver-poet", label: "Поэт Серебряного века" },
  { key: "soviet-hero", label: "Герой XX века" },
] as const;

export function resolvePortraitKey(
  portraitKey: string,
  workIllustrationKey: string,
  heroName: string,
  socialEstate: string
): string {
  if (portraitKey && portraitKey !== "auto") return portraitKey;

  const lowerName = heroName.toLowerCase();
  const lowerEstate = socialEstate.toLowerCase();

  if (
    lowerName.includes("татьяна") ||
    lowerName.includes("ольга") ||
    lowerName.includes("софья") ||
    lowerName.includes("наташа") ||
    lowerName.includes("марья") ||
    lowerName.includes("раневская") ||
    lowerName.includes("одинцова") ||
    lowerName.includes("аня") ||
    lowerName.includes("варя") ||
    lowerName.includes("мери")
  ) {
    return "noble-lady";
  }
  if (
    lowerName.includes("катерина") ||
    lowerName.includes("кабаниха") ||
    lowerName.includes("варвара") ||
    lowerName.includes("матрёна") ||
    lowerName.includes("аксинья") ||
    lowerName.includes("наталья")
  ) {
    return "volga-heroine";
  }
  if (
    lowerName.includes("игорь") ||
    lowerName.includes("всеволод") ||
    lowerName.includes("святослав") ||
    lowerName.includes("кончак") ||
    lowerName.includes("ярославна")
  ) {
    return "prince-warrior";
  }
  if (
    lowerName.includes("раскольников") ||
    lowerName.includes("обломов") ||
    lowerName.includes("соня") ||
    lowerName.includes("мармеладов") ||
    lowerName.includes("беликов")
  ) {
    return "petersburg-thinker";
  }
  if (
    lowerName.includes("базаров") ||
    lowerName.includes("трофимов") ||
    lowerName.includes("лопахин") ||
    lowerEstate.includes("разночин")
  ) {
    return "raznochinets";
  }
  if (
    lowerName.includes("мелехов") ||
    lowerName.includes("пугачёв") ||
    lowerEstate.includes("казач")
  ) {
    return "cossack";
  }
  if (
    lowerName.includes("савелий") ||
    lowerName.includes("ермил") ||
    lowerName.includes("шухов") ||
    lowerName.includes("лука") ||
    lowerName.includes("каратаев") ||
    lowerEstate.includes("крестьян")
  ) {
    return "folk-seeker";
  }
  if (
    lowerName.includes("дикой") ||
    lowerName.includes("городничий") ||
    lowerName.includes("чичиков") ||
    lowerName.includes("собакевич") ||
    lowerName.includes("плюшкин") ||
    lowerName.includes("фамусов") ||
    lowerEstate.includes("купеч") ||
    lowerEstate.includes("чинов")
  ) {
    return "merchant";
  }

  switch (workIllustrationKey) {
    case "ancient":
      return "prince-warrior";
    case "volga":
      return "volga-heroine";
    case "petersburg":
      return "petersburg-thinker";
    case "silver":
      return "silver-poet";
    case "soviet":
      return "soviet-hero";
    case "epic":
      return "cossack";
    default:
      return "noble-man";
  }
}

export function HeroPortrait({
  portraitKey = "auto",
  workIllustrationKey = "noble",
  heroName = "",
  socialEstate = "",
  size = 64,
}: {
  portraitKey?: string;
  workIllustrationKey?: string;
  heroName?: string;
  socialEstate?: string;
  size?: number;
}) {
  const resolved = resolvePortraitKey(
    portraitKey,
    workIllustrationKey,
    heroName,
    socialEstate
  );

  const palettes: Record<
    string,
    { bg: string; accent: string; ink: string; badge: string }
  > = {
    "noble-man": {
      bg: "#F3ECE2",
      accent: "#7A2E34",
      ink: "#231E1A",
      badge: "Дворянский профиль",
    },
    "noble-lady": {
      bg: "#F6ECEB",
      accent: "#8B3A42",
      ink: "#231E1A",
      badge: "Женский образ",
    },
    "volga-heroine": {
      bg: "#F5ECE0",
      accent: "#9C522B",
      ink: "#261E18",
      badge: "Волжский характер",
    },
    "prince-warrior": {
      bg: "#EFE9DC",
      accent: "#8A6220",
      ink: "#241E17",
      badge: "Древняя Русь",
    },
    "petersburg-thinker": {
      bg: "#EAEDF0",
      accent: "#3C4F5E",
      ink: "#1E2226",
      badge: "Петербургский тип",
    },
    raznochinets: {
      bg: "#E9EFEA",
      accent: "#2E4A3E",
      ink: "#1C241E",
      badge: "Разночинец",
    },
    merchant: {
      bg: "#F2E9DB",
      accent: "#7D4E24",
      ink: "#231C15",
      badge: "Купец / Чиновник",
    },
    "folk-seeker": {
      bg: "#EFECE2",
      accent: "#5D5234",
      ink: "#221E16",
      badge: "Народный тип",
    },
    cossack: {
      bg: "#F2E8DE",
      accent: "#7A2E34",
      ink: "#231B17",
      badge: "Степной образ",
    },
    "silver-poet": {
      bg: "#EFEAF2",
      accent: "#5A3550",
      ink: "#201920",
      badge: "Серебряный век",
    },
    "soviet-hero": {
      bg: "#EBECE7",
      accent: "#3B4A3E",
      ink: "#1E211E",
      badge: "Эпоха XX века",
    },
  };

  const p = palettes[resolved] ?? palettes["noble-man"];

  return (
    <div
      style={{ width: size, height: size, backgroundColor: p.bg }}
      className="relative shrink-0 rounded-full border border-[#D8CEBE] overflow-hidden shadow-inner flex items-center justify-center"
      title={p.badge}
    >
      <svg
        viewBox="0 0 80 80"
        className="w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Engraved frame ring */}
        <circle
          cx="40"
          cy="40"
          r="36"
          stroke={p.accent}
          strokeOpacity="0.35"
          strokeWidth="1"
          strokeDasharray="2 2"
        />

        {/* Silhouette variations */}
        {resolved === "noble-lady" && (
          <g>
            {/* Chignon & curls */}
            <circle cx="40" cy="30" r="11" fill={p.ink} />
            <circle cx="49" cy="26" r="5" fill={p.ink} />
            <path
              d="M30 33C30 24 35 20 41 20C46 20 50 24 50 33C50 40 46 44 40 44C34 44 30 40 30 33Z"
              fill="#EADBC8"
              stroke={p.ink}
              strokeWidth="1.2"
            />
            <path d="M30 31C32 23 39 20 48 24C44 25 36 27 31 33Z" fill={p.ink} />
            {/* Empire dress shoulders */}
            <path
              d="M21 72C23 55 30 49 40 49C50 49 57 55 59 72Z"
              fill={p.accent}
              fillOpacity="0.88"
            />
            <path
              d="M34 49L40 55L46 49"
              fill="#FBF9F5"
              stroke={p.ink}
              strokeWidth="1"
            />
            <path d="M37 44V50M43 44V50" stroke={p.ink} strokeWidth="1.2" />
          </g>
        )}

        {resolved === "volga-heroine" && (
          <g>
            {/* Traditional Russian patterned shawl */}
            <path
              d="M22 72C22 50 27 21 40 20C53 21 58 50 58 72Z"
              fill={p.accent}
            />
            <ellipse
              cx="40"
              cy="33"
              rx="9"
              ry="11"
              fill="#EADBC8"
              stroke={p.ink}
              strokeWidth="1.2"
            />
            <path d="M31 29C35 25 45 25 49 29" stroke={p.ink} strokeWidth="1.5" />
            <circle cx="31" cy="57" r="2" fill="#E8C68E" />
            <circle cx="49" cy="59" r="2.2" fill="#E8C68E" />
            <circle cx="40" cy="63" r="1.8" fill="#E8C68E" />
          </g>
        )}

        {resolved === "prince-warrior" && (
          <g>
            {/* Cloak & armor */}
            <path
              d="M17 72C20 53 29 48 40 48C51 48 60 53 63 72Z"
              fill={p.accent}
            />
            <ellipse cx="40" cy="35" rx="9" ry="11" fill="#EADBC8" stroke={p.ink} strokeWidth="1.2" />
            {/* Beard */}
            <path d="M32 37C33 45 36 48 40 48C44 48 47 45 48 37Z" fill={p.ink} fillOpacity="0.85" />
            {/* Medieval Rus pointed helmet */}
            <path
              d="M29 31C29 21 35 16 40 11C45 16 51 21 51 31Z"
              fill="#B9AC96"
              stroke={p.ink}
              strokeWidth="1.3"
            />
            <line x1="40" y1="11" x2="40" y2="33" stroke={p.ink} strokeWidth="1.3" />
          </g>
        )}

        {resolved === "petersburg-thinker" && (
          <g>
            {/* Overcoat & raised collar */}
            <path d="M19 72C22 54 29 49 40 49C51 49 58 54 61 72Z" fill={p.ink} fillOpacity="0.86" />
            <path d="M29 52L35 45H45L51 52" fill={p.accent} />
            <ellipse cx="40" cy="34" rx="9" ry="11" fill="#E6D8C8" stroke={p.ink} strokeWidth="1.2" />
            {/* Tousled hair */}
            <path d="M30 33C29 22 36 18 43 20C49 21 51 26 50 33C47 26 35 26 30 33Z" fill={p.ink} />
          </g>
        )}

        {resolved === "raznochinets" && (
          <g>
            <path d="M20 72C23 55 30 50 40 50C50 50 57 55 60 72Z" fill={p.accent} />
            <ellipse cx="40" cy="34" rx="9.5" ry="11" fill="#EADBC8" stroke={p.ink} strokeWidth="1.2" />
            <path d="M30 32C30 22 36 19 42 19C48 20 51 24 50 32C46 27 35 26 30 32Z" fill={p.ink} />
            {/* Round spectacles */}
            <circle cx="36" cy="34" r="3" stroke={p.ink} strokeWidth="1.1" />
            <circle cx="44" cy="34" r="3" stroke={p.ink} strokeWidth="1.1" />
            <line x1="39" y1="34" x2="41" y2="34" stroke={p.ink} strokeWidth="1" />
          </g>
        )}

        {resolved === "merchant" && (
          <g>
            <path d="M17 72C20 53 28 48 40 48C52 48 60 53 63 72Z" fill={p.accent} />
            <ellipse cx="40" cy="33" rx="10.5" ry="11" fill="#EADBC8" stroke={p.ink} strokeWidth="1.2" />
            {/* Wide beard & cap */}
            <path d="M30 36C31 46 35 50 40 50C45 50 49 46 50 36Z" fill={p.ink} fillOpacity="0.82" />
            <path d="M28 28C30 20 50 20 52 28Z" fill={p.ink} />
          </g>
        )}

        {resolved === "folk-seeker" && (
          <g>
            <path d="M19 72C22 55 30 50 40 50C50 50 58 55 61 72Z" fill="#7D6B4F" />
            <path d="M35 50L40 58L45 50" fill="#F5EFE6" />
            <ellipse cx="40" cy="34" rx="9.5" ry="11" fill="#E6D2B8" stroke={p.ink} strokeWidth="1.2" />
            <path d="M30 31C32 22 48 22 50 31C46 26 34 26 30 31Z" fill="#6E5D47" />
            <path d="M33 39C35 45 45 45 47 39Z" fill="#6E5D47" />
          </g>
        )}

        {resolved === "cossack" && (
          <g>
            <path d="M18 72C21 54 29 49 40 49C51 49 59 54 62 72Z" fill={p.accent} />
            <ellipse cx="40" cy="35" rx="9" ry="10.5" fill="#E6D1B8" stroke={p.ink} strokeWidth="1.2" />
            {/* Papakha / Cossack fur cap */}
            <rect x="29" y="16" width="22" height="12" rx="4" fill={p.ink} />
            {/* Mustache */}
            <path d="M34 39C37 37 43 37 46 39" stroke={p.ink} strokeWidth="2" strokeLinecap="round" />
          </g>
        )}

        {resolved === "silver-poet" && (
          <g>
            <path d="M20 72C23 55 30 50 40 50C50 50 57 55 60 72Z" fill={p.ink} />
            <path d="M31 50C35 56 45 56 49 50L45 64H35Z" fill={p.accent} />
            <ellipse cx="40" cy="33" rx="9" ry="11" fill="#EFE4D8" stroke={p.ink} strokeWidth="1.2" />
            <path d="M30 31C31 21 39 18 46 21C50 23 51 28 49 32C44 25 35 26 30 31Z" fill={p.ink} />
          </g>
        )}

        {resolved === "soviet-hero" && (
          <g>
            <path d="M19 72C22 54 30 49 40 49C50 49 58 54 61 72Z" fill={p.accent} />
            <ellipse cx="40" cy="34" rx="9.5" ry="11" fill="#EADBC8" stroke={p.ink} strokeWidth="1.2" />
            <path d="M29 29C30 20 48 19 51 28L53 31H27Z" fill={p.ink} fillOpacity="0.88" />
          </g>
        )}

        {(resolved === "noble-man" || !palettes[resolved]) && (
          <g>
            {/* Tailcoat & cravat */}
            <path d="M19 72C22 54 29 49 40 49C51 49 58 54 61 72Z" fill={p.accent} />
            <path d="M36 49L40 60L44 49Z" fill="#FBF9F5" />
            <ellipse cx="40" cy="34" rx="9" ry="11" fill="#EADBC8" stroke={p.ink} strokeWidth="1.2" />
            {/* Sideburns & Romantic curls */}
            <path
              d="M30 34C29 23 36 18 43 20C49 22 51 27 50 34C48 27 34 26 30 34Z"
              fill={p.ink}
            />
          </g>
        )}
      </svg>
    </div>
  );
}

export function WorkIllustration({
  illustrationKey,
  title,
}: {
  illustrationKey: string;
  title: string;
}) {
  const imageMap: Record<string, string> = {
    ancient: "/images/hero-ancient.png",
    noble: "/images/hero-noble-19c.png",
    petersburg: "/images/hero-petersburg.png",
    volga: "/images/hero-volga.png",
  };

  const imgSrc = imageMap[illustrationKey];

  if (imgSrc) {
    return (
      <div className="relative w-full h-full overflow-hidden rounded-xl border border-[#DFD5C5] bg-[#F4EFE6]">
        <img
          src={imgSrc}
          alt={`Литературная иллюстрация к произведению «${title}»`}
          className="w-full h-full object-cover object-center"
        />
        <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-black/5" />
      </div>
    );
  }

  // Bespoke museum engraving SVG scenes for estate, epic, silver, soviet
  return (
    <div className="relative w-full h-full overflow-hidden rounded-xl border border-[#DFD5C5] bg-[#F4EFE6] flex items-center justify-center">
      {illustrationKey === "estate" && (
        <svg viewBox="0 0 320 220" className="w-full h-full" fill="none">
          <rect width="320" height="220" fill="#F5F0E6" />
          <path d="M0 165Q80 152 160 163T320 158V220H0Z" fill="#D9E0D3" />
          {/* Manor house */}
          <rect x="92" y="102" width="136" height="58" fill="#FAF6EE" stroke="#3D362E" strokeWidth="1.5" />
          <polygon points="84,102 160,64 236,102" fill="#7A2E34" fillOpacity="0.85" stroke="#3D362E" strokeWidth="1.5" />
          {/* White columns */}
          {[112, 134, 156, 178, 200].map((x) => (
            <rect key={x} x={x} y="106" width="6" height="54" fill="#EFE8DA" stroke="#3D362E" strokeWidth="1" />
          ))}
          {/* Cherry orchard blossoms */}
          <circle cx="52" cy="126" r="28" fill="#E8DDD8" stroke="#6E5A4F" strokeWidth="1" />
          <circle cx="270" cy="122" r="30" fill="#E6DFD6" stroke="#6E5A4F" strokeWidth="1" />
          <path d="M52 154V176M270 152V176" stroke="#4D3E33" strokeWidth="3" />
          {[38, 62, 48, 258, 278, 266].map((cx, i) => (
            <circle key={i} cx={cx} cy={112 + (i % 3) * 10} r="3.5" fill="#FBF9F5" stroke="#B87A80" strokeWidth="0.8" />
          ))}
        </svg>
      )}

      {illustrationKey === "epic" && (
        <svg viewBox="0 0 320 220" className="w-full h-full" fill="none">
          <rect width="320" height="220" fill="#F6F0E4" />
          <circle cx="230" cy="64" r="24" fill="#E8C68E" fillOpacity="0.5" />
          <path d="M0 150Q90 128 180 148T320 138V220H0Z" fill="#DFD3BC" />
          {/* Winding steppe river */}
          <path d="M165 148C135 168 210 182 145 220H195C240 184 170 165 185 148Z" fill="#B5C4CA" />
          {/* Ancient oak */}
          <path d="M72 152V106M72 122L54 106M72 118L92 104" stroke="#3E3228" strokeWidth="3" strokeLinecap="round" />
          <circle cx="72" cy="92" r="28" fill="#6F7D5C" fillOpacity="0.6" stroke="#3E3228" strokeWidth="1.2" />
          {/* Horizon birds */}
          <path d="M180 76Q186 70 192 76M196 68Q202 62 208 68" stroke="#4A4139" strokeWidth="1.2" />
        </svg>
      )}

      {illustrationKey === "silver" && (
        <svg viewBox="0 0 320 220" className="w-full h-full" fill="none">
          <rect width="320" height="220" fill="#F3EFF4" />
          {/* Moscow / Neva dusk */}
          <path d="M0 162H320V220H0Z" fill="#DED8DF" />
          <rect x="44" y="88" width="64" height="74" fill="#E8E1E6" stroke="#3C323B" strokeWidth="1.3" />
          <rect x="205" y="76" width="76" height="86" fill="#E8E1E6" stroke="#3C323B" strokeWidth="1.3" />
          {/* Glowing window */}
          <rect x="228" y="100" width="26" height="32" fill="#E7C27D" stroke="#3C323B" strokeWidth="1.2" />
          {/* Wrought-iron fence & lantern */}
          <line x1="158" y1="62" x2="158" y2="168" stroke="#2D252C" strokeWidth="2.5" />
          <circle cx="158" cy="56" r="9" fill="#F4D38B" stroke="#2D252C" strokeWidth="1.3" />
          {/* Quill & open notebook */}
          <rect x="118" y="168" width="84" height="28" rx="3" fill="#FBF9F5" stroke="#3C323B" strokeWidth="1.2" />
          <path d="M178 182L204 148" stroke="#7A2E34" strokeWidth="2" />
        </svg>
      )}

      {illustrationKey === "soviet" && (
        <svg viewBox="0 0 320 220" className="w-full h-full" fill="none">
          <rect width="320" height="220" fill="#F3F1EA" />
          {/* Winter frost & warm lantern */}
          <path d="M0 164H320V220H0Z" fill="#DFDDD2" />
          <circle cx="160" cy="108" r="54" fill="#EBD094" fillOpacity="0.35" />
          {/* Lantern */}
          <rect x="140" y="82" width="40" height="58" rx="4" fill="#F4D690" stroke="#2E2B26" strokeWidth="1.6" />
          <path d="M134 82H186L172 68H148Z" fill="#3E3A34" />
          <rect x="134" y="140" width="52" height="10" rx="2" fill="#3E3A34" />
          {/* Birch branches */}
          <path d="M30 220L76 80M290 220L248 92" stroke="#4D4840" strokeWidth="2" />
          <rect x="52" y="172" width="216" height="16" rx="2" fill="#C9B99F" stroke="#4D4840" strokeWidth="1" />
        </svg>
      )}
    </div>
  );
}
