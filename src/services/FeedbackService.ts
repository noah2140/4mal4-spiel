export type FeedbackEvent = 'correct' | 'wrong' | 'win' | 'lose';

const VIBRATION: Record<FeedbackEvent, number[]> = {
    correct: [30],
    wrong: [70, 50, 70],
    win: [40, 60, 40, 60, 160],
    lose: [260],
};

// Töne: [Frequenz in Hz, Dauer in s], nacheinander gespielt.
const TONES: Record<FeedbackEvent, [number, number][]> = {
    correct: [[660, 0.09], [880, 0.12]],
    wrong: [[220, 0.18]],
    win: [[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.25]],
    lose: [[392, 0.14], [330, 0.14], [262, 0.3]],
};

let audioContext: AudioContext | null = null;

export const vibrate = (event: FeedbackEvent): void => {
    try {
        // Nicht überall verfügbar (z. B. iPhone/Safari): dann passiert einfach nichts.
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            navigator.vibrate(VIBRATION[event]);
        }
    } catch {
        /* ignorieren */
    }
};

export const playSound = (event: FeedbackEvent): void => {
    try {
        const AudioCtx: typeof AudioContext | undefined =
            window.AudioContext ?? (window as any).webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioContext) audioContext = new AudioCtx();
        const ctx = audioContext;
        if (ctx.state === 'suspended') void ctx.resume();

        let start = ctx.currentTime;
        TONES[event].forEach(([frequency, duration]) => {
            const oscillator = ctx.createOscillator();
            const gain = ctx.createGain();
            oscillator.type = event === 'wrong' ? 'triangle' : 'sine';
            oscillator.frequency.value = frequency;
            gain.gain.setValueAtTime(0.0001, start);
            gain.gain.exponentialRampToValueAtTime(0.12, start + 0.01);
            gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
            oscillator.connect(gain).connect(ctx.destination);
            oscillator.start(start);
            oscillator.stop(start + duration + 0.02);
            start += duration;
        });
    } catch {
        /* ignorieren */
    }
};
