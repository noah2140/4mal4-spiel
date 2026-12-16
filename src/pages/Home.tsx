import React, { useEffect, useMemo, useState } from 'react';
import Confetti from '../components/animations/Confetti';
import ScreenShake from "../components/animations/ScreenShake";
import GameControls from '../components/game/GameControls';
import Tries from '../components/game/Tries';
import WordGrid from '../components/game/WordGrid';
import TopBar from '../components/layout/TopBar';
import Modals from '../components/shared/Modals';
import Toast from '../components/shared/Toast';
import { useOptions } from '../context/OptionsContext';
import useFeedback from '../hooks/useFeedback';
import useAnimationController from '../hooks/useAnimationController';
import useBodyScrollLock from '../hooks/useBodyScrollLock';
import useGuessHandler from '../hooks/useGuessHandler';
import useModalManager from '../hooks/useModalManager';
import usePuzzleLoader from '../hooks/usePuzzleLoader';
import useShake from '../hooks/useShake';
import { useSwapPairs } from '../hooks/useSwapPairs';
import useToast from '../hooks/useToast';
import useWordOrder from '../hooks/useWordOrder';
import { createEmptyProgress } from '../services/ProgressService';
import { OPTION_CONFETTI, OPTION_SHAKE } from '../services/OptionsService';
import { FeedbackEvent } from '../services/FeedbackService';
import { getLocalDateString } from '../utils/date';
import { getEffectiveStreak } from '../utils/streak';
import { fetchStatistics } from '../services/StatisticsService';
import './Home.css';

const areArraysEqual = (arr1: string[], arr2: string[]) => {
    if (arr1.length !== arr2.length) return false;

    const sortedArr1 = [...arr1].sort();
    const sortedArr2 = [...arr2].sort();

    return sortedArr1.every((item, index) => item === sortedArr2[index]);
};

const Home: React.FC = () => {
    const {
        puzzles,
        currentPuzzle,
        progress,
        handleSelectPuzzle,
        setShowModal,
        showModal,
        handleProgressUpdate,
    } = usePuzzleLoader();

    const { isOn } = useOptions();
    const { shake, triggerShake } = useShake();
    const { message: toastMessage, showToast } = useToast();
    const [statistics, setStatistics] = useState(fetchStatistics);
    const [animatePairs, setAnimatePairs] = useState<[number, number][]>([]);
    const [confetti, setConfetti] = useState({ burst: 0, big: false });
    const feedback = useFeedback();
    const confettiOn = isOn(OPTION_CONFETTI);

    const handleFeedback = (event: FeedbackEvent, mistakes = 0) => {
        feedback(event);
        if (event === 'win' && confettiOn) {
            setConfetti((prev) => ({ burst: prev.burst + 1, big: mistakes === 0 }));
        }
        if (event === 'lose') {
            showToast('Leider nicht geschafft – morgen gibt es ein neues Puzzle.');
        }
    };

    // Abgelaufene Serien (seit gestern nichts gelöst) werden als 0 angezeigt.
    const displayStatistics = useMemo(
        () => ({ ...statistics, streak: getEffectiveStreak(statistics, getLocalDateString()) }),
        [statistics]
    );

    const {
        showAboutModal,
        showStatisticsModal,
        showOptionsModal,
        toggleModal,
    } = useModalManager();

    useBodyScrollLock(showModal || showAboutModal || showStatisticsModal || showOptionsModal);

    const currentDate = currentPuzzle?.date ?? null;

    const currentProgress = useMemo(
        () => (currentDate ? progress[currentDate] ?? createEmptyProgress(currentDate) : null),
        [currentDate, progress]
    );

    const solvedWords = currentProgress
        ? currentProgress.correctTries.flatMap((tryItem) => tryItem.words)
        : [];

    const { wordOrder, shuffleWords, applySwaps } = useWordOrder(currentPuzzle, solvedWords);

    const { handleGuess, selectedWords, setSelectedWords } = useGuessHandler({
        currentPuzzle,
        progress: currentProgress,
        updateProgress: handleProgressUpdate,
        triggerShake,
        shouldShake: isOn(OPTION_SHAKE),
        setStatistics,
        setAnimatePairs,
        onCorrectGuess: applySwaps,
        onFeedback: handleFeedback,
    });

    const { guessAnimationInProgress, animateTiles, startGuessAnimation } = useAnimationController();

    // Auswahl zurücksetzen, sobald ein anderes Puzzle geladen wird.
    useEffect(() => {
        setSelectedWords([]);
    }, [currentDate, setSelectedWords]);

    const swapPairs = useSwapPairs(wordOrder, selectedWords);

    const handleGuessWithAnimation = () => {
        const isAlreadyGuessed =
            currentProgress?.falseTries.some((attempt) => areArraysEqual(attempt, selectedWords)) ?? false;

        if (isAlreadyGuessed) {
            showToast('Diese Wörter hast du schon probiert.');
            return;
        }

        startGuessAnimation(selectedWords, () => handleGuess(swapPairs));
    };

    const calculateAnimationDelays = () => selectedWords.map((_, index) => index * 0.1);

    const remainingTries = currentProgress ? 4 - currentProgress.falseTries.length : 4;
    const gameOver = currentProgress ? currentProgress.correctTries.length === 4 : false;

    return (
        <ScreenShake trigger={shake}>
            <div>
                <TopBar
                    onShowPuzzleModal={() => setShowModal(true)}
                    onShowAboutModal={() => toggleModal('about')}
                    onShowStatisticsModal={() => toggleModal('statistics')}
                    onShowOptionsModal={() => toggleModal('options')}
                    guessAnimationInProgress={guessAnimationInProgress}
                />

                <Modals
                    showModal={showModal}
                    showAboutModal={showAboutModal}
                    showStatisticsModal={showStatisticsModal}
                    showOptionsModal={showOptionsModal}
                    puzzles={puzzles}
                    progress={progress}
                    currentPuzzle={currentPuzzle}
                    statistics={displayStatistics}
                    toggleModal={toggleModal}
                    handleSelectPuzzle={handleSelectPuzzle}
                    setShowModal={setShowModal}
                />

                <Toast message={toastMessage} />
                <Confetti burst={confetti.burst} big={confetti.big} />

                {currentPuzzle && currentProgress ? (
                    <div id="main-container">
                        <Tries
                            falseTries={currentProgress.falseTries}
                            categories={currentPuzzle.categories}
                        />

                        <WordGrid
                            puzzle={currentPuzzle}
                            progress={currentProgress}
                            selectedWords={selectedWords}
                            setSelectedWords={setSelectedWords}
                            remainingWords={wordOrder}
                            animateTiles={animateTiles}
                            animationDelays={calculateAnimationDelays()}
                            animatePairs={animatePairs}
                            guessAnimationInProgress={guessAnimationInProgress}
                        />

                        {!gameOver && (
                            <div className="remaining-tries-container">
                                <p className="remaining-tries-text">Verbleibende Versuche:</p>
                                <div className="tries-bubbles">
                                    {Array.from({ length: remainingTries }).map((_, index) => (
                                        <div key={index} className="bubble"></div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <GameControls
                            onShuffle={shuffleWords}
                            onDeselect={() => setSelectedWords([])}
                            onEnter={handleGuessWithAnimation}
                            isEnterDisabled={selectedWords.length < 4 || guessAnimationInProgress}
                            isShuffleDisabled={guessAnimationInProgress}
                            isDeselectDisabled={selectedWords.length < 1 || guessAnimationInProgress}
                            showResults={gameOver}
                            onShowResults={() => toggleModal('statistics')}
                        />
                    </div>
                ) : (
                    <p>Aktuell ist kein Puzzle verfügbar. Bitte versuche es später noch einmal.</p>
                )}
            </div>
        </ScreenShake>
    );
};

export default Home;
