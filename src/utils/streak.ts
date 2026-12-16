import { Statistics } from '../types/Statistics';
import { getPreviousDay } from './date';

/**
 * Serie = Anzahl aufeinanderfolgender Tage, an denen mindestens ein Puzzle gelöst wurde.
 * Zählt der Tag, an dem gelöst wurde (nicht das Datum des Puzzles).
 */
export const registerWin = (stats: Statistics, today: string): Statistics => {
    const last = stats.lastSolvedDate;
    let streak: number;

    if (last === today) {
        streak = Math.max(stats.streak, 1);
    } else if (last === undefined || last === getPreviousDay(today)) {
        // last === undefined: alte Statistik ohne Datum, die bisherige Serie wird weitergeführt.
        streak = stats.streak + 1;
    } else {
        streak = 1;
    }

    return { ...stats, streak, lastSolvedDate: today };
};

/** Angezeigte Serie: Ist seit gestern kein Puzzle gelöst worden, ist sie abgelaufen. */
export const getEffectiveStreak = (stats: Statistics, today: string): number => {
    const last = stats.lastSolvedDate;
    if (last === undefined) return stats.streak;
    return last === today || last === getPreviousDay(today) ? stats.streak : 0;
};
