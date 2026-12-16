import { useEffect, useRef, useState } from 'react';
import { Puzzle, PuzzleCategory } from '../types/Puzzle';
import { PuzzleProgress } from '../types/Progress';
import { saveProgress } from '../services/ProgressService';
import { fetchStatistics, updateStatistics } from '../services/StatisticsService';
import { Statistics } from '../types/Statistics';
import { FeedbackEvent } from '../services/FeedbackService';
import { getLocalDateString } from '../utils/date';
import { registerWin } from '../utils/streak';

const MAX_FALSE_TRIES = 4;
const CORRECT_GUESS_DELAY_MS = 500;

interface UseGuessHandlerOptions {
    currentPuzzle: Puzzle | null;
    progress: PuzzleProgress | null;
    updateProgress: (updatedProgress: PuzzleProgress) => void;
    triggerShake: () => void;
    shouldShake: boolean;
    setStatistics: (statistics: Statistics) => void;
    setAnimatePairs: (pairs: [number, number][]) => void;
    onCorrectGuess: (pairs: [number, number][]) => void;
    /** Rückmeldung für Vibration, Töne, Konfetti; bei 'win' mit Anzahl der Fehlversuche. */
    onFeedback?: (event: FeedbackEvent, mistakes?: number) => void;
}

const useGuessHandler = ({
    currentPuzzle,
    progress,
    updateProgress,
    triggerShake,
    shouldShake,
    setStatistics,
    setAnimatePairs,
    onCorrectGuess,
    onFeedback,
}: UseGuessHandlerOptions) => {
    const [selectedWords, setSelectedWords] = useState<string[]>([]);
    const timeoutRef = useRef<number | null>(null);

    useEffect(() => () => {
        if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    }, []);

    const handleGuess = (pairs: [number, number][]) => {
        if (!currentPuzzle || selectedWords.length < 4) return;

        // Kopie sortieren, damit der State nicht verändert wird.
        const guess = [...selectedWords].sort();

        const correctCategory = currentPuzzle.categories.find((category: PuzzleCategory) =>
            category.words.every((word: string) => guess.includes(word))
        );

        let updatedStats: Statistics = { ...fetchStatistics() };

        if (correctCategory) {
            setAnimatePairs(pairs);

            timeoutRef.current = window.setTimeout(() => {
                const categoryIndex = currentPuzzle.categories.findIndex(
                    (cat) => cat.name === correctCategory.name
                );
                const difficulty = categoryIndex + 1;

                const newProgress: PuzzleProgress = {
                    date: currentPuzzle.date,
                    correctTries: [
                        ...(progress?.correctTries || []),
                        { category: correctCategory.name, words: guess, difficulty },
                    ],
                    falseTries: progress?.falseTries || [],
                    tryOrder: [...(progress?.tryOrder || []), 1],
                    state: 'Gestartet',
                };

                if (newProgress.correctTries.length === 4) {
                    newProgress.state = 'Gelöst';
                    updatedStats = registerWin(updatedStats, getLocalDateString());
                    updatedStats.nrSolved++;
                    updatedStats.nrAttempted++;
                    onFeedback?.('win', progress?.falseTries.length ?? 0);
                } else {
                    onFeedback?.('correct');
                }

                setSelectedWords([]);
                onCorrectGuess(pairs);

                saveProgress(currentPuzzle.date, newProgress);
                updateProgress(newProgress);
                updateStatistics(updatedStats);
                setStatistics(updatedStats);
            }, CORRECT_GUESS_DELAY_MS);
        } else {
            const newProgress: PuzzleProgress = {
                date: currentPuzzle.date,
                correctTries: progress?.correctTries || [],
                falseTries: [...(progress?.falseTries || []), guess],
                tryOrder: [...(progress?.tryOrder || []), 0],
                state: 'Gestartet',
            };

            if (newProgress.falseTries.length >= MAX_FALSE_TRIES) {
                setSelectedWords([]);
                const solvedCategoryNames = new Set(
                    newProgress.correctTries.map((tryItem) => tryItem.category)
                );

                const missingCategories = currentPuzzle.categories
                    .map((category, index) => ({ category, difficulty: index + 1 }))
                    .filter(({ category }) => !solvedCategoryNames.has(category.name));

                newProgress.correctTries = [
                    ...newProgress.correctTries,
                    ...missingCategories.map(({ category, difficulty }) => ({
                        category: category.name,
                        words: category.words,
                        difficulty,
                    })),
                ];

                newProgress.state = 'Nicht geschafft';
                updatedStats.streak = 0;
                updatedStats.nrAttempted++;
            }

            if (shouldShake) {
                triggerShake();
            }
            onFeedback?.(newProgress.state === 'Nicht geschafft' ? 'lose' : 'wrong');
            saveProgress(currentPuzzle.date, newProgress);
            updateProgress(newProgress);

            updateStatistics(updatedStats);
            setStatistics(updatedStats);
        }
    };

    return { handleGuess, selectedWords, setSelectedWords };
};

export default useGuessHandler;
