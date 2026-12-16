export interface Option {
    name: string;
    isOn: boolean;
}

export const OPTION_DARK_MODE = 'Dunkelmodus';
export const OPTION_TRY_STRENGTH = 'Stärke der Versuche anzeigen';
export const OPTION_SHAKE = 'Wackeln bei Fehlversuchen';
export const OPTION_CONFETTI = 'Konfetti bei gelöstem Puzzle';
export const OPTION_HAPTICS = 'Vibration';
export const OPTION_SOUND = 'Töne';

const OPTIONS_KEY = "user-options";

// Dunkelmodus: Ohne gespeicherte Einstellung gilt die Systemeinstellung des Geräts.
const systemPrefersDark = (): boolean => {
    try {
        return (
            typeof window !== 'undefined' &&
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-color-scheme: dark)').matches
        );
    } catch {
        return false;
    }
};

const getDefaultOptions = (): Option[] => [
    { name: OPTION_DARK_MODE, isOn: systemPrefersDark() },
    { name: OPTION_TRY_STRENGTH, isOn: true },
    { name: OPTION_SHAKE, isOn: true },
    { name: OPTION_CONFETTI, isOn: true },
    { name: OPTION_HAPTICS, isOn: true },
    { name: OPTION_SOUND, isOn: false },
];

export const loadOptions = (): Option[] => {
    try {
        const savedOptionsString = localStorage.getItem(OPTIONS_KEY);
        let savedOptions = savedOptionsString ? JSON.parse(savedOptionsString) : [];

        const updatedOptions = getDefaultOptions().map((defaultOption) => {
            const existingOption = savedOptions.find(
                (savedOption: Option) => savedOption.name === defaultOption.name
            );
            return existingOption || defaultOption;
        });

        if (JSON.stringify(savedOptions) !== JSON.stringify(updatedOptions)) {
            localStorage.setItem(OPTIONS_KEY, JSON.stringify(updatedOptions));
        }

        return updatedOptions;
    } catch (error) {
        console.error('Failed to load options from localStorage:', error);
        return getDefaultOptions();
    }
};

export const saveOptions = (options: Option[]): void => {
    localStorage.setItem(OPTIONS_KEY, JSON.stringify(options));
};
