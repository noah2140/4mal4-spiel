import { Puzzle } from '../types/Puzzle';
import { puzzles as allPuzzles } from '../assets/puzzles';

const LEGACY_PUZZLE_STORAGE_KEY = 'puzzles';

export function isPuzzleComplete(puzzle: Puzzle): boolean {
    return (
        puzzle.categories.length === 4 &&
        puzzle.categories.every(
            (category) =>
                category.name.trim() !== '' &&
                category.words.length === 4 &&
                category.words.every((word) => word.trim() !== '')
        )
    );
}

// Nur vollständige Puzzles, nach Datum sortiert. Platzhalter und Lücken fallen hier raus.
const completePuzzles: Puzzle[] = allPuzzles
    .filter(isPuzzleComplete)
    .sort((a, b) => a.date.localeCompare(b.date));

export function fetchPuzzles(): Puzzle[] {
    return completePuzzles;
}

export function fetchPuzzleByDate(date: string): Puzzle | null {
    return completePuzzles.find((puzzle) => puzzle.date === date) || null;
}

/** Neuestes vollständiges Puzzle, dessen Datum nicht nach `date` liegt. */
export function fetchLatestPuzzleUpTo(date: string): Puzzle | null {
    for (let i = completePuzzles.length - 1; i >= 0; i--) {
        if (completePuzzles[i].date <= date) return completePuzzles[i];
    }
    return null;
}

/** Frühere Versionen haben alle Puzzles in den localStorage geschrieben. Wird nie gelesen, kann weg. */
export function clearLegacyPuzzleStorage(): void {
    try {
        localStorage.removeItem(LEGACY_PUZZLE_STORAGE_KEY);
    } catch (error) {
        console.error('Failed to clear legacy puzzle storage', error);
    }
}
