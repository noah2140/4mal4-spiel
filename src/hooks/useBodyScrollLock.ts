import { useEffect } from 'react';

/** Sperrt das Scrollen der Seite, solange z. B. ein Modal offen ist. */
const useBodyScrollLock = (locked: boolean) => {
    useEffect(() => {
        document.body.classList.toggle('no-scroll', locked);
        return () => {
            document.body.classList.remove('no-scroll');
        };
    }, [locked]);
};

export default useBodyScrollLock;
