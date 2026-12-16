import React, { useRef } from 'react';
import useClickOutside from '../../hooks/useClickOutside';
import useModalA11y from '../../hooks/useModalA11y';
import { useOptions } from '../../context/OptionsContext';
import useInstallPrompt from '../../hooks/useInstallPrompt';
import './OptionsModal.css';

interface OptionsModalProps {
    onClose: () => void;
}

const OptionsModal: React.FC<OptionsModalProps> = ({ onClose }) => {
    const modalRef = useRef<HTMLDivElement>(null);
    const { options, toggleOption } = useOptions();
    const { canInstall, showIosHint, install } = useInstallPrompt();

    useClickOutside(modalRef, onClose);
    useModalA11y(modalRef, onClose);

    return (
        <div className="modal-overlay">
            <div className="modal-content" ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="options-modal-title" tabIndex={-1}>
                <div className="modal-entry">
                    <h2 id="options-modal-title">Einstellungen</h2>

                    <button className="close-button" onClick={onClose} aria-label="Schließen">
                        &times;
                    </button>
                </div>

                <ul className="options-list">
                    {options.map((option) => (
                        <li key={option.name} className="option-item">
                            <span className="option-name">{option.name}</span>
                            <TogglePill isOn={option.isOn} onToggle={() => toggleOption(option.name)} label={option.name} />
                        </li>
                    ))}
                </ul>

                {canInstall && (
                    <button className="regular-button install-button" onClick={install}>
                        Als App installieren
                    </button>
                )}
                {showIosHint && (
                    <p className="install-hint">
                        Als App auf dem iPhone: In Safari auf das Teilen-Symbol tippen und „Zum Home-Bildschirm“ wählen.
                    </p>
                )}
            </div>
        </div>
    );
};

interface TogglePillProps {
    isOn: boolean;
    onToggle: () => void;
    label: string;
}

const TogglePill: React.FC<TogglePillProps> = ({ isOn, onToggle, label }) => {
    return (
        <div
            className={`toggle-pill ${isOn ? 'on' : 'off'}`}
            role="switch"
            aria-label={label}
            aria-checked={isOn}
            tabIndex={0}
            onClick={onToggle}
            onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onToggle();
                }
            }}
        >
            <div className="toggle-circle">{isOn ? 'I' : 'O'}</div>
        </div>
    );
};

export default OptionsModal;
