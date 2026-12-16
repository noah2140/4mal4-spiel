import { RefObject, useEffect, useRef } from 'react';

const FOCUSABLE =
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Tastatur-Verhalten für Modals:
 * - Fokus wandert beim Öffnen ins Modal und danach zurück zum auslösenden Element
 * - Escape schließt das Modal
 * - Tab bleibt innerhalb des Modals (Fokus-Falle)
 */
const useModalA11y = (ref: RefObject<HTMLElement | null>, onClose: () => void) => {
    const onCloseRef = useRef(onClose);

    useEffect(() => {
        onCloseRef.current = onClose;
    });

    useEffect(() => {
        const modal = ref.current;
        if (!modal) return;

        const previouslyFocused = document.activeElement as HTMLElement | null;
        modal.focus();

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onCloseRef.current();
                return;
            }
            if (event.key !== 'Tab') return;

            const focusable = Array.from(modal.querySelectorAll<HTMLElement>(FOCUSABLE));
            if (focusable.length === 0) {
                event.preventDefault();
                modal.focus();
                return;
            }

            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            const active = document.activeElement;

            if (event.shiftKey && (active === first || active === modal)) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && active === last) {
                event.preventDefault();
                first.focus();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            previouslyFocused?.focus?.();
        };
    }, [ref]);
};

export default useModalA11y;
