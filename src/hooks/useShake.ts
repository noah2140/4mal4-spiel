import { useCallback, useEffect, useRef, useState } from 'react';

const SHAKE_DURATION_MS = 500;

const useShake = () => {
    const [shake, setShake] = useState(false);
    const timeoutRef = useRef<number | null>(null);

    const triggerShake = useCallback(() => {
        setShake(true);
        if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
        timeoutRef.current = window.setTimeout(() => setShake(false), SHAKE_DURATION_MS);
    }, []);

    useEffect(() => () => {
        if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    }, []);

    return { shake, triggerShake };
};

export default useShake;
