import { useCallback, useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const isStandalone = (): boolean =>
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as any).standalone === true;

const isIos = (): boolean =>
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    // iPadOS gibt sich als Mac aus
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/**
 * Installation als App:
 * - Android/Chrome/Edge: Button löst die Installation aus
 * - iPhone/iPad: es gibt keinen Dialog, nur die Anleitung "Teilen → Zum Home-Bildschirm"
 */
const useInstallPrompt = () => {
    const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
    const [installed, setInstalled] = useState(isStandalone);

    useEffect(() => {
        const onPrompt = (event: Event) => {
            event.preventDefault();
            setDeferred(event as BeforeInstallPromptEvent);
        };
        const onInstalled = () => {
            setInstalled(true);
            setDeferred(null);
        };
        window.addEventListener('beforeinstallprompt', onPrompt);
        window.addEventListener('appinstalled', onInstalled);
        return () => {
            window.removeEventListener('beforeinstallprompt', onPrompt);
            window.removeEventListener('appinstalled', onInstalled);
        };
    }, []);

    const install = useCallback(async () => {
        if (!deferred) return;
        await deferred.prompt();
        await deferred.userChoice;
        setDeferred(null);
    }, [deferred]);

    return {
        canInstall: !installed && deferred !== null,
        showIosHint: !installed && isIos(),
        install,
    };
};

export default useInstallPrompt;
