import { puzzles } from './puzzles';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const isRealDate = (date: string): boolean => {
    if (!DATE_PATTERN.test(date)) return false;
    const parsed = new Date(`${date}T00:00:00Z`);
    return !isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
};

// Platzhalter: Datum vorhanden, alles andere leer (so wie z. B. der Eintrag 2099-12-31).
const isPlaceholder = (puzzle: (typeof puzzles)[number]): boolean =>
    puzzle.categories.every(
        (category) => category.name.trim() === '' && category.words.every((word) => word.trim() === '')
    );

describe('puzzles.ts', () => {
    it('hat gültige, eindeutige und aufsteigend sortierte Daten', () => {
        const errors: string[] = [];
        const seen = new Set<string>();

        puzzles.forEach((puzzle, index) => {
            if (!isRealDate(puzzle.date)) errors.push(`${puzzle.date}: ungültiges Datum`);
            if (seen.has(puzzle.date)) errors.push(`${puzzle.date}: Datum doppelt vorhanden`);
            seen.add(puzzle.date);
            if (index > 0 && puzzles[index - 1].date >= puzzle.date) {
                errors.push(`${puzzle.date}: nicht aufsteigend nach ${puzzles[index - 1].date}`);
            }
        });

        expect(errors).toEqual([]);
    });

    it('hat nur komplett ausgefüllte Puzzles (oder reine Platzhalter)', () => {
        const errors: string[] = [];

        puzzles.filter((puzzle) => !isPlaceholder(puzzle)).forEach((puzzle) => {
            if (puzzle.categories.length !== 4) {
                errors.push(`${puzzle.date}: ${puzzle.categories.length} statt 4 Kategorien`);
            }

            const names = new Set<string>();
            const words = new Set<string>();

            puzzle.categories.forEach((category, i) => {
                const name = category.name.trim();
                if (name === '') errors.push(`${puzzle.date}: Kategorie ${i + 1} ohne Namen`);
                if (names.has(name.toLowerCase())) errors.push(`${puzzle.date}: Kategoriename doppelt: ${name}`);
                names.add(name.toLowerCase());

                if (category.words.length !== 4) {
                    errors.push(`${puzzle.date}: "${name}" hat ${category.words.length} statt 4 Wörter`);
                }
                category.words.forEach((word) => {
                    const key = word.trim().toLowerCase();
                    if (key === '') errors.push(`${puzzle.date}: "${name}" enthält ein leeres Wort`);
                    else if (words.has(key)) errors.push(`${puzzle.date}: Wort doppelt im Puzzle: ${word}`);
                    words.add(key);
                });
            });
        });

        expect(errors).toEqual([]);
    });
});
