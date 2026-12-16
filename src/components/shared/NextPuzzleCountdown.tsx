import React, { useEffect, useState } from 'react';
import { formatCountdown, getSecondsUntilMidnight } from '../../utils/date';

const NextPuzzleCountdown: React.FC = () => {
    const [seconds, setSeconds] = useState(getSecondsUntilMidnight);

    useEffect(() => {
        const id = window.setInterval(() => setSeconds(getSecondsUntilMidnight()), 1000);
        return () => window.clearInterval(id);
    }, []);

    return (
        <p className="next-puzzle">
            Nächstes Puzzle in <span className="next-puzzle-time">{formatCountdown(seconds)}</span>
        </p>
    );
};

export default NextPuzzleCountdown;
