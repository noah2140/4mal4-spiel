import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useState } from 'react';
import {
    Option,
    OPTION_DARK_MODE,
    loadOptions,
    saveOptions,
} from '../services/OptionsService';

interface OptionsContextValue {
    options: Option[];
    isOn: (name: string) => boolean;
    toggleOption: (name: string) => void;
}

const OptionsContext = createContext<OptionsContextValue | null>(null);

const LIGHT_THEME_COLOR = '#ffffff';
const DARK_THEME_COLOR = '#151b28';

export const OptionsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [options, setOptions] = useState<Option[]>(loadOptions);

    const darkMode = options.find((option) => option.name === OPTION_DARK_MODE)?.isOn ?? false;

    // Einzige Stelle, die den Dunkelmodus auf die Seite anwendet.
    // useLayoutEffect, damit beim Laden kein kurzes Aufblitzen des hellen Designs entsteht.
    useLayoutEffect(() => {
        document.body.classList.toggle('dark-mode', darkMode);
        const themeMetaTag = document.querySelector('meta[name="theme-color"]');
        if (themeMetaTag) {
            themeMetaTag.setAttribute('content', darkMode ? DARK_THEME_COLOR : LIGHT_THEME_COLOR);
        }
    }, [darkMode]);

    useEffect(() => {
        saveOptions(options);
    }, [options]);

    const isOn = useCallback(
        (name: string) => options.find((option) => option.name === name)?.isOn ?? false,
        [options]
    );

    const toggleOption = useCallback((name: string) => {
        setOptions((prev) =>
            prev.map((option) => (option.name === name ? { ...option, isOn: !option.isOn } : option))
        );
    }, []);

    return (
        <OptionsContext.Provider value={{ options, isOn, toggleOption }}>
            {children}
        </OptionsContext.Provider>
    );
};

export const useOptions = (): OptionsContextValue => {
    const context = useContext(OptionsContext);
    if (!context) {
        throw new Error('useOptions muss innerhalb von <OptionsProvider> verwendet werden.');
    }
    return context;
};
