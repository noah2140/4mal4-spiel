import { useCallback, useEffect, useMemo, useState } from 'react';
import { Puzzle } from '../types/Puzzle';
import { PuzzleProgress, AllPuzzleProgress } from '../types/Progress';
import {
    clearLegacyPuzzleStorage,
    fetchLatestPuzzleUpTo,
    fetchPuzzleByDate,
    fetchPuzzles,
} from '../services/PuzzleService';
import { fetchAllProgress } from '../services/ProgressService';
import { getLocalDateString } from '../utils/date';

const LAST_OPENED_KEY = 'lastOpenedPuzzle';
const STORED_TODAY_KEY = 'today';

// Puzzle des Tages, oder (falls es für den Tag keins gibt) das neueste davor.
const resolvePuzzleForDay = (date: string): Puzzle | null =>
    fetchPuzzleByDate(date) ?? fetchLatestPuzzleUpTo(date);

// Am selben Tag wird das zuletzt geöffnete Puzzle wieder geladen, an einem neuen Tag das heutige.
const pickInitialPuzzle = (today: string): Puzzle | null => {
    const storedToday = localStorage.getItem(STORED_TODAY_KEY);
    let candidate = today;

    if (storedToday === today) {
        const lastOpened = localStorage.getItem(LAST_OPENED_KEY);
        if (lastOpened && lastOpened <= today) candidate = lastOpened;
    } else {
        localStorage.setItem(STORED_TODAY_KEY, today);
        localStorage.setItem(LAST_OPENED_KEY, today);
    }

    return resolvePuzzleForDay(candidate);
};

const usePuzzleLoader = () => {
    const [today, setToday] = useState<string>(getLocalDateString);
    const [currentPuzzle, setCurrentPuzzle] = useState<Puzzle | null>(() => pickInitialPuzzle(today));
    const [progress, setProgress] = useState<AllPuzzleProgress>(fetchAllProgress);
    const [showModal, setShowModal] = useState(false);

    // Nur Puzzles bis einschließlich heute sind spielbar.
    const puzzles = useMemo(
        () => fetchPuzzles().filter((puzzle) => puzzle.date <= today),
        [today]
    );

    useEffect(() => {
        clearLegacyPuzzleStorage();
    }, []);

    // Seite lag über Nacht im Hintergrund: beim Zurückkommen auf das neue Tages-Puzzle wechseln.
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.visibilityState !== 'visible') return;
            const now = getLocalDateString();
            if (now === today) return;
            setToday(now);
            setCurrentPuzzle(pickInitialPuzzle(now));
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
    }, [today]);

    const handleSelectPuzzle = useCallback(
        (date: string) => {
            if (date <= today) {
                const puzzle = fetchPuzzleByDate(date);
                if (puzzle) {
                    setCurrentPuzzle(puzzle);
                    localStorage.setItem(LAST_OPENED_KEY, date);
                }
            }
            setShowModal(false);
        },
        [today]
    );

    const handleProgressUpdate = useCallback((updatedProgress: PuzzleProgress) => {
        setProgress((prevProgress) => ({
            ...prevProgress,
            [updatedProgress.date]: updatedProgress,
        }));
    }, []);

    return {
        puzzles,
        currentPuzzle,
        progress,
        handleSelectPuzzle,
        setShowModal,
        showModal,
        handleProgressUpdate,
    };
};

export default usePuzzleLoader;
