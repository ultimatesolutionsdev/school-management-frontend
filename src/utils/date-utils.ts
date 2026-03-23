import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);
dayjs.extend(timezone);
export interface MonthOption {
  label: string;
  value: string;
}

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/**
 * Generates an array of monthNames up to the current month (or a specified month) for a given year.
 * @param year - Optional year, defaults to current year.
 * @param upToMonth - Optional month index (0 = Jan, 11 = Dec), defaults to current month if year is current year.
 * @returns Array of month objects with { label, value }
 */
export function getMonthsUpToCurrent(): MonthOption[] {
  const now = new Date();
  const currentMonthIndex = now.getMonth(); // 0-based
  const currentYear = now.getFullYear();
  const previousYear = currentYear - 1;

  const results: MonthOption[] = [];

  // Current year → from current month back to January
  for (let i = currentMonthIndex; i >= 0; i--) {
    results.push({
      label: `${monthNames[i]}, ${currentYear}`,
      value: `${currentYear}-${String(i + 1).padStart(2, "0")}`,
    });
  }

  // Previous year → full year Dec → Jan
  for (let i = 11; i >= 0; i--) {
    results.push({
      label: `${monthNames[i]}, ${previousYear}`,
      value: `${previousYear}-${String(i + 1).padStart(2, "0")}`,
    });
  }

  return results;
}

/**
 * Get current month and year in { label, value } format
 */
export function getCurrentMonthOption(): MonthOption {
  const now = new Date();

  const monthIndex = now.getMonth(); // 0-based
  const year = now.getFullYear();

  return {
    label: `${monthNames[monthIndex]}, ${year}`,
    value: `${year}-${String(monthIndex + 1).padStart(2, "0")}`,
  };
}

export function calDiffTime({
  startTime,
  endTime,
}: {
  startTime: string | null | undefined;
  endTime: string | null | undefined;
}) {
  if (!startTime || !endTime) return "";

  const start = dayjs(startTime, "YYYY-MM-DD HH:mm:ss");
  const end = dayjs(endTime, "YYYY-MM-DD HH:mm:ss");

  const diffMinutes = end.diff(start, "minute");
  const hours = Math.floor(diffMinutes / 60);
  const minutes = diffMinutes % 60;

  return `${hours}h : ${minutes}m`;
}

export function formatHour(hour: number | null): string {
  if (hour === null) return "--:--"; // optional, for null values
  const h = Math.floor(hour);
  const m = Math.round((hour - h) * 60);
  // padStart ensures 2 digits for hours and minutes
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
}

export function formatTime(time: string | null | undefined) {
  return dayjs.utc(time, "HH:mm").tz(dayjs.tz.guess()).format("hh:mm A");
}

export const formatDate = ({
  date,
  format,
}: {
  date?: string | number | Date | dayjs.Dayjs | null | undefined;
  format?: string;
}) => {
  if (!date) return "";
  return dayjs(date).format(format ? format : "DD.MM.YYYY");
};

export const getDayByDate = ({
  date,
  format,
}: {
  date?: string | number | Date | dayjs.Dayjs | null | undefined;
  format?: string;
}) => {
  if (!date) return "";
  // Default format: three-letter day name
  return dayjs(date)
    .format(format ?? "ddd")
    .toUpperCase();
};

export const convertNumToMin = (minutes: number): string => {
  if (minutes === undefined || minutes === null) {
    return "00:00";
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  const formattedHours = String(hours).padStart(2, "0");
  const formattedMinutes = String(remainingMinutes).padStart(2, "0");

  return `${formattedHours}h : ${formattedMinutes}m`;
};
