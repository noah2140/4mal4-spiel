import { useEffect, useRef } from 'react';

// pointerdown deckt Maus, Touch und Stift ab. Der Callback wird über eine Ref gehalten,
// damit der Listener nicht bei jedem Render neu registriert wird.
const useClickOutside = (ref: React.RefObject<HTMLElement | null>, onClose: () => void) => {
    const onCloseRef = useRef(onClose);

    useEffect(() => {
        onCloseRef.current = onClose;
    });

    useEffect(() => {
        const handleClickOutside = (event: PointerEvent) => {
            if (ref.current && !ref.current.contains(event.target as Node)) {
                onCloseRef.current();
            }
        };

        document.addEventListener('pointerdown', handleClickOutside);

        return () => {
            document.removeEventListener('pointerdown', handleClickOutside);
        };
    }, [ref]);
};

export default useClickOutside;
