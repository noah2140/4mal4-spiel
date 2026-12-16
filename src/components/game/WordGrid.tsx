import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Puzzle } from '../../types/Puzzle';
import { PuzzleProgress } from '../../types/Progress';
import './WordGrid.css';

export interface WordGridProps {
    puzzle: Puzzle;
    progress: PuzzleProgress | null;
    selectedWords: string[];
    setSelectedWords: React.Dispatch<React.SetStateAction<string[]>>;
    remainingWords: string[];
    animateTiles: string[];
    animationDelays: number[];
    animatePairs: [number, number][];
    guessAnimationInProgress: boolean;
}

const WordGrid: React.FC<WordGridProps> = ({
    puzzle,
    progress,
    selectedWords,
    setSelectedWords,
    remainingWords,
    animateTiles,
    animationDelays,
    animatePairs,
    guessAnimationInProgress,
}) => {
    const [tilePositions, setTilePositions] = useState<any[]>([]);
    const tileRefs = useRef<(HTMLButtonElement | null)[]>([] as (HTMLButtonElement | null)[]);
    const [deviceType, setDeviceType] = useState<'mobile' | 'tablet' | 'pc' | 'unknown'>('unknown');
    const [isPortrait, setIsPortrait] = useState(true);

    useEffect(() => {
        const checkDeviceType = () => {
            let width = window.innerWidth;
            let height = window.innerHeight;

            setIsPortrait(height > width);

            if (!isPortrait) {
                let temp = height;
                height = width;
                width = temp;
            }

            if (width <= 650) {
                setDeviceType('mobile');
            } else if (width > 650 && width <= 800) {
                setDeviceType('tablet');
            } else if (width > 800) {
                setDeviceType('pc');
            } else {
                setDeviceType('unknown');
            }
        };

        checkDeviceType();

        window.addEventListener('resize', checkDeviceType);

        return () => {
            window.removeEventListener('resize', checkDeviceType);
        };
    }, []);

    const calculateFontSize = (word: string): number => {
        let baseSize: number;
        switch (deviceType) {
            case 'mobile':
                baseSize = 18;
                break;
            case 'tablet':
                baseSize = 20;
                break;
            case 'pc':
                baseSize = 24;
                break;
            default:
                baseSize = 17;
        }

        const maxLength = 5;
        return word.length > maxLength
            ? (baseSize * maxLength) / word.length
            : baseSize;
    };

    // Direkt aus dem Fortschritt abgeleitet, kein eigener State nötig.
    const solvedCategories = progress
        ? progress.correctTries.map((tryItem) => ({
              category: tryItem.category,
              difficulty: tryItem.difficulty,
          }))
        : [];

    const toggleWordSelection = (word: string) => {
        setSelectedWords((prevSelected) =>
            prevSelected.includes(word)
                ? prevSelected.filter((w) => w !== word)
                : [...prevSelected, word].slice(0, 4)
        );
    };

    const animateWordSwap = () => {
        animatePairs.forEach(([index1, index2]) => {
            const tile1 = tileRefs.current[index1];
            const tile2 = tileRefs.current[index2];

            if (tile1 && tile2) {
                const pos1 = tilePositions[index1];
                const pos2 = tilePositions[index2];

                tile1.style.transition = 'transform 0.5s ease';
                tile2.style.transition = 'transform 0.5s ease';
                tile1.style.transform = `translate(${pos2.left - pos1.left}px, ${pos2.top - pos1.top}px)`;
                tile2.style.transform = `translate(${pos1.left - pos2.left}px, ${pos1.top - pos2.top}px)`;

                setTimeout(() => {
                    tile1.style.transition = '';
                    tile2.style.transition = '';
                    tile1.style.transform = '';
                    tile2.style.transform = '';
    
                    const updatedPositions = [...tilePositions];
                    updatedPositions[index1] = pos2;
                    updatedPositions[index2] = pos1;
    
                    setTilePositions(updatedPositions);
                }, 500);
            }
        });
    };

    // Mischen-Animation (FLIP): Bleibt die Menge der Wörter gleich und ändert sich nur die
    // Reihenfolge, gleiten die Kacheln von ihrem alten zum neuen Platz.
    const previousWords = useRef<string[]>(remainingWords);
    useLayoutEffect(() => {
        const previous = previousWords.current;
        previousWords.current = remainingWords;

        const sameSet =
            previous.length === remainingWords.length &&
            previous.length > 0 &&
            [...previous].sort().join('|') === [...remainingWords].sort().join('|');
        const orderChanged = sameSet && previous.some((word, i) => word !== remainingWords[i]);
        if (!orderChanged) return;
        if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

        const rects = tileRefs.current.map((tile) => (tile ? tile.getBoundingClientRect() : null));
        const moved: HTMLButtonElement[] = [];

        remainingWords.forEach((word, newIndex) => {
            const tile = tileRefs.current[newIndex];
            const oldRect = rects[previous.indexOf(word)];
            const newRect = rects[newIndex];
            if (!tile || !oldRect || !newRect) return;
            const dx = oldRect.left - newRect.left;
            const dy = oldRect.top - newRect.top;
            if (dx === 0 && dy === 0) return;
            tile.style.transition = 'none';
            tile.style.transform = `translate(${dx}px, ${dy}px)`;
            moved.push(tile);
        });

        if (moved.length === 0) return;
        void moved[0].offsetHeight; // Reflow erzwingen, damit der Startzustand gilt
        moved.forEach((tile) => {
            tile.style.transition = 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)';
            tile.style.transform = '';
        });
        const timer = window.setTimeout(() => {
            moved.forEach((tile) => {
                tile.style.transition = '';
            });
        }, 480);
        return () => window.clearTimeout(timer);
    }, [remainingWords]);

    useEffect(() => {
        if (animatePairs.length > 0) {
            animateWordSwap();
        }
    }, [animatePairs]);

    useEffect(() => {
        if (tileRefs.current.length > 0) {
            const positions = tileRefs.current.map((tile) =>
                tile ? tile.getBoundingClientRect() : { top: 0, left: 0 }
            );
            setTilePositions(positions);
        }
    }, [remainingWords]);

    return (
        <div className="word-grid-container">
            {solvedCategories.map(({ category, difficulty }) => {
                const categoryData = puzzle.categories.find((cat) => cat.name === category);

                const categoryWords = categoryData ? [...categoryData.words].sort().join(', ') : '';

                return (
                    <div key={category} className={`solved-category difficulty-${difficulty}`}>
                        <h3>{category}</h3>
                        <p>{categoryWords}</p>
                        <div className="difficultyNumber">{difficulty}</div>
                    </div>
                );
            })}

            {remainingWords.map((word, index) => {
                const delay = animationDelays[selectedWords.indexOf(word)] || 0;

                return (
                    <button
                        key={index}
                        className={`word-tile ${selectedWords.includes(word) ? 'selected' : ''} ${
                            animateTiles.includes(word) ? 'animate' : ''
                        }`}
                        style={{ 
                            animationDelay: `${delay}s`,
                            fontSize: `${calculateFontSize(word)}px`
                        }}
                        aria-pressed={selectedWords.includes(word)}
                        ref={(el: HTMLButtonElement | null) => { tileRefs.current[index] = el; }}
                        onClick={() => !guessAnimationInProgress && toggleWordSelection(word)} 
                        disabled={guessAnimationInProgress} 
                    >
                        {word}
                    </button>
                );
            })}
        </div>
    );
};

export default WordGrid;
