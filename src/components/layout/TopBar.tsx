import React from 'react';
import { FaQuestionCircle, FaChartBar, FaCog, FaList } from 'react-icons/fa';
import './TopBar.css';

interface TopBarProps {
    onShowPuzzleModal: () => void;
    onShowAboutModal: () => void;
    onShowStatisticsModal: () => void;
    onShowOptionsModal: () => void;
    guessAnimationInProgress: boolean;
}

const TopBar: React.FC<TopBarProps> = ({
    onShowPuzzleModal,
    onShowAboutModal,
    onShowStatisticsModal,
    onShowOptionsModal,
    guessAnimationInProgress,
}) => {
    return (
        <div className="top-bar">
            <button
                id="puzzle-list-button"
                onClick={() => { if (!guessAnimationInProgress) onShowPuzzleModal(); }}
                disabled={guessAnimationInProgress}
                aria-label="Puzzle-Liste"
            >
                <FaList size={20} aria-hidden="true" />
            </button>

            <div id="right-modal-buttons">
                <button 
                    onClick={() => { if (!guessAnimationInProgress) onShowStatisticsModal();}}
                    disabled={guessAnimationInProgress}
                    aria-label="Statistiken"
                >
                    <FaChartBar size={20} aria-hidden="true" />
                </button>
                <button 
                    onClick={() => { if (!guessAnimationInProgress) onShowAboutModal();}}
                    disabled={guessAnimationInProgress}
                    aria-label="Info"
                >
                    <FaQuestionCircle size={20} aria-hidden="true" />
                </button>
                <button 
                    onClick={() => { if (!guessAnimationInProgress) onShowOptionsModal();}}
                    disabled={guessAnimationInProgress}
                    aria-label="Einstellungen"
                >
                    <FaCog size={20} aria-hidden="true" />
                </button>
            </div>
        </div>
    );
};

export default TopBar;
