import { useCallback, useState } from 'react';
import { Puzzle } from '../types/Puzzle';

const shuffle = (array: string[]): string[] => {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
};

interface OrderState {
    date: string | null;
    order: string[];
}

const createInitialOrder = (puzzle: Puzzle | null): OrderState => ({
    date: puzzle?.date ?? null,
    order: puzzle ? shuffle(puzzle.categories.flatMap((category) => category.words)) : [],
});

/**
 * Verwaltet die Reihenfolge der Wörter im Raster.
 * Gemischt wird nur beim Laden eines Puzzles und auf Wunsch (Mischen-Knopf).
 * Gelöste Wörter werden nur herausgefiltert, die übrigen behalten ihren Platz.
 */
const useWordOrder = (puzzle: Puzzle | null, solvedWords: string[]) => {
    const [state, setState] = useState<OrderState>(() => createInitialOrder(puzzle));

    // Anderes Puzzle: neu mischen (Zustand während des Renderns anpassen, kein Extra-Effekt nötig).
    if (state.date !== (puzzle?.date ?? null)) {
        setState(createInitialOrder(puzzle));
    }

    const solved = new Set(solvedWords);
    const wordOrder = state.order.filter((word) => !solved.has(word));

    const shuffleWords = useCallback(() => {
        setState((prev) => ({ ...prev, order: shuffle(wordOrder) }));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [wordOrder.join('|')]);

    // Wendet die Tauschpaare einer richtigen Kategorie an, damit die Reihenfolge nach dem
    // Entfernen der gelösten Wörter zur Animation passt.
    const applySwaps = useCallback(
        (pairs: [number, number][]) => {
            setState((prev) => {
                const next = [...wordOrder];
                pairs.forEach(([i, j]) => {
                    [next[i], next[j]] = [next[j], next[i]];
                });
                return { ...prev, order: next };
            });
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [wordOrder.join('|')]
    );

    return { wordOrder, shuffleWords, applySwaps };
};

export default useWordOrder;
