import { PuzzleProgress, AllPuzzleProgress } from '../types/Progress';

const ALL_PROGRESS_KEY = 'allPuzzleProgress';

export function createEmptyProgress(date: string): PuzzleProgress {
    return {
        date,
        correctTries: [],
        falseTries: [],
        tryOrder: [],
        state: 'Noch nicht gestartet',
    };
}

export function fetchAllProgress(): AllPuzzleProgress {
    try {
        const storedProgress = localStorage.getItem(ALL_PROGRESS_KEY);
        return storedProgress ? JSON.parse(storedProgress) : {};
    } catch (error) {
        console.error('Failed to load progress', error);
        return {};
    }
}

export function saveAllProgress(progress: AllPuzzleProgress): void {
    localStorage.setItem(ALL_PROGRESS_KEY, JSON.stringify(progress));
}

export function fetchProgress(date: string): PuzzleProgress | null {
    return fetchAllProgress()[date] || null;
}

export function saveProgress(date: string, progress: PuzzleProgress): void {
    const allProgress = fetchAllProgress();
    allProgress[date] = progress;
    saveAllProgress(allProgress);
}

export function deleteProgress(date: string): void {
    const allProgress = fetchAllProgress();
    delete allProgress[date];
    saveAllProgress(allProgress);
}
