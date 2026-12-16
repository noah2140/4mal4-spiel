/**
 * Lokales Datum als 'YYYY-MM-DD'.
 * Im Gegensatz zu toISOString() (UTC) wechselt das Datum damit um Mitternacht
 * der Ortszeit und nicht erst um 1 bzw. 2 Uhr.
 */
export const getLocalDateString = (date: Date = new Date()): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const WEEKDAYS_DE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];

/** 'YYYY-MM-DD' -> 'Mo, 24.03.2025' (ohne Zeitzonen-Umrechnung). */
export const formatDateDE = (isoDate: string): string => {
    const [year, month, day] = isoDate.split('-').map(Number);
    if (!year || !month || !day) return isoDate;
    const weekday = WEEKDAYS_DE[new Date(year, month - 1, day).getDay()];
    return `${weekday}, ${String(day).padStart(2, '0')}.${String(month).padStart(2, '0')}.${year}`;
};

/** Der Tag davor, als 'YYYY-MM-DD'. */
export const getPreviousDay = (isoDate: string): string => {
    const [year, month, day] = isoDate.split('-').map(Number);
    return getLocalDateString(new Date(year, month - 1, day - 1));
};

/** Sekunden bis zum nächsten Mitternacht (Ortszeit). */
export const getSecondsUntilMidnight = (now: Date = new Date()): number => {
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    return Math.max(0, Math.ceil((midnight.getTime() - now.getTime()) / 1000));
};

export const formatCountdown = (totalSeconds: number): string => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':');
};