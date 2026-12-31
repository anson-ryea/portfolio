import type { CvCollectionItem } from "@nuxt/content";

export type CvEducation = CvCollectionItem["education"][number];
export type CvExperience = CvCollectionItem["experience"][number];
export type CvAward = NonNullable<CvCollectionItem["awards"]>[number];
export type CvPeriod = CvEducation["period"];

interface ParsedYearMonth {
  year: number;
  month: number;
  numeric: number;
}

function parseYearMonth(ym: string | null | undefined): ParsedYearMonth | null {
  if (!ym) return null;
  const match = /^(\d{4})-(\d{2})$/.exec(ym.trim());
  if (!match) return null;
  const year = Number.parseInt(match[1]!, 10);
  const month = Number.parseInt(match[2]!, 10);
  if (month < 1 || month > 12) return null;
  return { year, month, numeric: year * 100 + month };
}

function formatYearMonth(ym: string, locale: string): string {
  const parsed = parseYearMonth(ym);
  if (!parsed) return ym;
  return new Date(parsed.year, parsed.month - 1, 1).toLocaleDateString(locale, {
    month: "short",
    year: "numeric",
  });
}

export function formatCvPeriod(
  period: CvPeriod,
  locale: string,
  labels: { present: string; expected: string },
): string {
  let endStr: string;
  if (period.end === null) {
    endStr = labels.present;
  } else if (period.expected) {
    endStr = `${labels.expected} ${formatYearMonth(period.end, locale)}`;
  } else {
    endStr = formatYearMonth(period.end, locale);
  }

  if (period.start === null) {
    return capitalizeFirstLetter(endStr);
  }

  return `${formatYearMonth(period.start, locale)} ~ ${endStr}`;
}

export function isCvPeriodCurrent(period: CvPeriod, now = new Date()): boolean {
  const nowNumeric = now.getFullYear() * 100 + (now.getMonth() + 1);
  const start = parseYearMonth(period.start);
  const end = parseYearMonth(period.end);
  const hasStarted = !start || start.numeric <= nowNumeric;
  const hasNotEnded = !end || end.numeric >= nowNumeric;
  return hasStarted && hasNotEnded;
}

export function parseCvGpa(grade?: string): { value: string; max: string } | null {
  if (!grade) return null;
  const match = /(\d+(?:[.,]\d+)?)\s*\/\s*(\d+(?:[.,]\d+)?)/.exec(grade);
  if (!match) return null;
  const maxNum = Number.parseFloat(match[2]!.replace(",", "."));
  if (Number.isNaN(maxNum)) return null;
  const usesComma = match[1]!.includes(",") || match[2]!.includes(",");
  const maxFormatted = maxNum.toFixed(1);
  return {
    value: match[1]!,
    max: usesComma ? maxFormatted.replace(".", ",") : maxFormatted,
  };
}

export function resolveInstitutionLogo(name: string): string | null {
  const normalised = name.toLowerCase();
  if (normalised.includes("cuhk") || normalised.includes("chinese university of hong kong")) {
    return "/content/education/cuhk.svg";
  }
  if (normalised.includes("kth")) {
    return "/content/education/kth.svg";
  }
  if (normalised.includes("lam woo")) {
    return "/content/experiences/lamwoo.png";
  }
  return null;
}

export function isPrimaryUniversity(institution: string): boolean {
  const normalised = institution.toLowerCase();
  return normalised.includes("cuhk") || normalised.includes("chinese university of hong kong");
}

export function formatExperienceDescription(
  experience: CvExperience,
  supervisedByLabel = "supervised by",
): string {
  const parts: string[] = [];
  if (experience.project) {
    parts.push(experience.project);
  }
  if (experience.supervisors) {
    const prefix = parts.length > 0 ? supervisedByLabel : capitalizeFirstLetter(supervisedByLabel);
    parts.push(`${prefix} ${experience.supervisors}`);
  }
  return parts.join(", ");
}

export function getExperienceHighlights(experience: CvExperience): string[] {
  return experience.summary ? [experience.summary, ...experience.bullets] : experience.bullets;
}

export interface GroupedAwardEntry {
  key: string;
  label: string;
}

export function groupAwardsByYear(awards: CvAward[]): Map<number, GroupedAwardEntry[]> {
  const grouped = new Map<number, GroupedAwardEntry[]>();
  for (const award of awards) {
    const label = award.status ? `${award.title} (${award.status})` : award.title;
    for (const year of award.years) {
      const list = grouped.get(year) ?? [];
      list.push({ key: `${year}-${award.title}-${award.issuer}`, label });
      grouped.set(year, list);
    }
  }
  return new Map(Array.from(grouped.entries()).sort((a, b) => b[0] - a[0]));
}

export function countAwardEntries(awards: CvAward[]): number {
  let total = 0;
  for (const award of awards) {
    total += award.years.length;
  }
  return total;
}
