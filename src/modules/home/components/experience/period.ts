import type { Job } from '../../data/experience';

const MONTHS = [
  'ene.',
  'feb.',
  'mar.',
  'abr.',
  'may.',
  'jun.',
  'jul.',
  'ago.',
  'sept.',
  'oct.',
  'nov.',
  'dic.',
];

const parse = (date: string) => date.split('-').map(Number);

function formatMonth(date: string) {
  const [year, month] = parse(date);
  return `${MONTHS[month - 1]} ${year}`;
}

/** "nov. 2024 - feb. 2025", como en LinkedIn. */
export function formatPeriod({ start, end }: Pick<Job, 'start' | 'end'>) {
  return `${formatMonth(start)} - ${end ? formatMonth(end) : 'actualidad'}`;
}

/** "1 año 2 meses", contando el mes de inicio y el de fin. Sin `end`, cuenta hasta `today` ('2026-12'). */
export function formatDuration({ start, end }: Pick<Job, 'start' | 'end'>, today: string) {
  const [fromYear, fromMonth] = parse(start);
  const [toYear, toMonth] = parse(end ?? today);
  const total = Math.max(1, (toYear - fromYear) * 12 + toMonth - fromMonth + 1);
  const years = Math.floor(total / 12);
  const months = total % 12;
  return [
    years && `${years} ${years === 1 ? 'año' : 'años'}`,
    months && `${months} ${months === 1 ? 'mes' : 'meses'}`,
  ]
    .filter(Boolean)
    .join(' ');
}
