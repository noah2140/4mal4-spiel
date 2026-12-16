import React, { useMemo, useState } from 'react';
import { Puzzle } from '../../types/Puzzle';
import { AllPuzzleProgress } from '../../types/Progress';
import './CalendarView.css';

interface CalendarViewProps {
    puzzles: Puzzle[];
    progress: AllPuzzleProgress;
    selectedPuzzle: string | null;
    onSelect: (date: string) => void;
}

const MONTHS_DE = [
    'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
    'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember',
];
const WEEKDAYS_SHORT = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

const monthIndex = (date: string): number => {
    const [year, month] = date.split('-').map(Number);
    return year * 12 + (month - 1);
};

const pad = (n: number) => String(n).padStart(2, '0');

const stateOf = (progress: AllPuzzleProgress, date: string): 'solved' | 'failed' | 'started' | 'new' => {
    const state = progress[date]?.state;
    if (state === 'Gelöst') return 'solved';
    if (state === 'Nicht geschafft') return 'failed';
    if (state === 'Gestartet') return 'started';
    return 'new';
};

const STATE_LABEL = {
    solved: 'gelöst',
    failed: 'nicht geschafft',
    started: 'begonnen',
    new: 'noch nicht gestartet',
};

const CalendarView: React.FC<CalendarViewProps> = ({ puzzles, progress, selectedPuzzle, onSelect }) => {
    const available = useMemo(() => new Set(puzzles.map((puzzle) => puzzle.date)), [puzzles]);

    const first = puzzles.length > 0 ? monthIndex(puzzles[0].date) : 0;
    const last = puzzles.length > 0 ? monthIndex(puzzles[puzzles.length - 1].date) : 0;

    const [current, setCurrent] = useState<number>(() => {
        const start = selectedPuzzle ?? puzzles[puzzles.length - 1]?.date;
        return start ? monthIndex(start) : 0;
    });

    if (puzzles.length === 0) return <p>Keine Puzzles vorhanden.</p>;

    const year = Math.floor(current / 12);
    const month = current % 12;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    // Montag = 0
    const offset = (new Date(year, month, 1).getDay() + 6) % 7;

    const cells: (number | null)[] = [
        ...Array.from({ length: offset }, () => null),
        ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];

    return (
        <div className="calendar">
            <div className="cal-nav">
                <button
                    className="cal-nav-button"
                    onClick={() => setCurrent((c) => Math.max(first, c - 1))}
                    disabled={current <= first}
                    aria-label="Vorheriger Monat"
                >
                    ‹
                </button>
                <span className="cal-title" aria-live="polite">
                    {MONTHS_DE[month]} {year}
                </span>
                <button
                    className="cal-nav-button"
                    onClick={() => setCurrent((c) => Math.min(last, c + 1))}
                    disabled={current >= last}
                    aria-label="Nächster Monat"
                >
                    ›
                </button>
            </div>

            <div className="cal-grid">
                {WEEKDAYS_SHORT.map((weekday) => (
                    <span key={weekday} className="cal-weekday">
                        {weekday}
                    </span>
                ))}

                {cells.map((day, index) => {
                    if (day === null) return <span key={`blank-${index}`} />;

                    const date = `${year}-${pad(month + 1)}-${pad(day)}`;
                    const hasPuzzle = available.has(date);
                    const state = stateOf(progress, date);
                    const isSelected = date === selectedPuzzle;

                    if (!hasPuzzle) {
                        return (
                            <span key={date} className="cal-day cal-none" aria-hidden="true">
                                {day}
                            </span>
                        );
                    }

                    return (
                        <button
                            key={date}
                            className={`cal-day cal-${state}${isSelected ? ' cal-selected' : ''}`}
                            onClick={() => onSelect(date)}
                            aria-label={`${day}. ${MONTHS_DE[month]} ${year}, ${STATE_LABEL[state]}`}
                            aria-current={isSelected ? 'true' : undefined}
                        >
                            {day}
                        </button>
                    );
                })}
            </div>

            <ul className="cal-legend">
                <li><span className="cal-dot cal-solved" />Gelöst</li>
                <li><span className="cal-dot cal-failed" />Nicht geschafft</li>
                <li><span className="cal-dot cal-started" />Begonnen</li>
                <li><span className="cal-dot cal-new" />Offen</li>
            </ul>
        </div>
    );
};

export default CalendarView;
