import React, { useRef, useState } from 'react';
import CalendarView from './CalendarView';
import useClickOutside from '../../hooks/useClickOutside';
import useModalA11y from '../../hooks/useModalA11y';
import { Puzzle } from '../../types/Puzzle';
import { AllPuzzleProgress } from '../../types/Progress';
import { formatDateDE } from '../../utils/date';
import './PuzzleModal.css';

interface PuzzleModalProps {
    puzzles: Puzzle[];
    progress: AllPuzzleProgress;
    selectedPuzzle: string | null;
    onSelect: (date: string) => void;
    onClose: () => void;
}

const VIEW_KEY = 'puzzleView';

const PuzzleModal: React.FC<PuzzleModalProps> = ({ puzzles, progress, selectedPuzzle, onSelect, onClose }) => {
    const modalRef = useRef<HTMLDivElement>(null);

    useClickOutside(modalRef, onClose);
    useModalA11y(modalRef, onClose);

    const [view, setView] = useState<'list' | 'calendar'>(() => {
        try {
            return localStorage.getItem(VIEW_KEY) === 'calendar' ? 'calendar' : 'list';
        } catch {
            return 'list';
        }
    });

    const changeView = (next: 'list' | 'calendar') => {
        setView(next);
        try {
            localStorage.setItem(VIEW_KEY, next);
        } catch {
            /* ignorieren */
        }
    };

    const reversedPuzzles = [...puzzles].reverse();

    return (
        <div className="modal-overlay">
            <div className="modal-content" ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="puzzle-modal-title" tabIndex={-1}>
                <div className="modal-entry">
                    <h2 id="puzzle-modal-title">Puzzles</h2>

                    <button className="close-button" onClick={onClose} aria-label="Schließen">
                        &times;
                    </button>
                </div>
                <div className="view-toggle" role="group" aria-label="Ansicht">
                    <button
                        className={view === 'list' ? 'active' : ''}
                        aria-pressed={view === 'list'}
                        onClick={() => changeView('list')}
                    >
                        Liste
                    </button>
                    <button
                        className={view === 'calendar' ? 'active' : ''}
                        aria-pressed={view === 'calendar'}
                        onClick={() => changeView('calendar')}
                    >
                        Kalender
                    </button>
                </div>
                {view === 'calendar' ? (
                    <CalendarView
                        puzzles={puzzles}
                        progress={progress}
                        selectedPuzzle={selectedPuzzle}
                        onSelect={onSelect}
                    />
                ) : (
                <ul>
                    {reversedPuzzles.map((puzzle, index) => {
                        const puzzleProgress = progress[puzzle.date];
                        const puzzleState = puzzleProgress ? puzzleProgress.state : 'Noch nicht gestartet';

                        const correctTries = puzzleProgress?.correctTries.length || 0;

                        const correctTriesFormatted = `${correctTries}/4`;

                        const statusString = puzzleState === 'Gestartet'
                            ? `${puzzleState} (${correctTriesFormatted})`
                            : puzzleState;

                        const isSelected = selectedPuzzle === puzzle.date;

                        const displayIndex = puzzles.length - index;

                        return (
                            <li key={puzzle.date} className={isSelected ? 'selected-puzzle' : ''}>
                                <button
                                    className="puzzle-item"
                                    onClick={() => onSelect(puzzle.date)}
                                    aria-current={isSelected ? 'true' : undefined}
                                >
                                    <span className="puzzleInfo">
                                        <span className="puzzleIndex">Puzzle #{displayIndex}</span>
                                        <span className="puzzleDate">{formatDateDE(puzzle.date)}</span>
                                    </span>
                                    <span className="puzzleStatus">{statusString}</span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
                )}
            </div>
        </div>
    );
};

export default PuzzleModal;
