import { useCallback, useEffect, useRef, useState } from 'react';

const useToast = (durationMs = 2000) => {
    const [message, setMessage] = useState<string | null>(null);
    const timeoutRef = useRef<number | null>(null);

    const showToast = useCallback(
        (text: string) => {
            setMessage(text);
            if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
            timeoutRef.current = window.setTimeout(() => setMessage(null), durationMs);
        },
        [durationMs]
    );

    useEffect(() => () => {
        if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    }, []);

    return { message, showToast };
};

export default useToast;
