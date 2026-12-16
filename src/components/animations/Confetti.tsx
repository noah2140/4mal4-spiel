import React, { useEffect, useRef } from 'react';

interface ConfettiProps {
    /** Jeder neue Wert löst einen Ausbruch aus (0 = nichts). */
    burst: number;
    /** Größerer Ausbruch, z. B. für ein Puzzle ohne Fehler. */
    big?: boolean;
}

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    rotation: number;
    spin: number;
    color: string;
    life: number;
}

const COLORS = ['#ffcc22', '#9ac757', '#9eaeff', '#cc66cc'];
const GRAVITY = 900; // px / s²
const LIFETIME = 2.6; // s

const Confetti: React.FC<ConfettiProps> = ({ burst, big = false }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const particles = useRef<Particle[]>([]);
    const frame = useRef<number | null>(null);
    const lastTime = useRef(0);

    useEffect(() => {
        if (burst === 0) return;
        if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
        const canvas = canvasRef.current;
        if (!canvas) return;

        const dpr = window.devicePixelRatio || 1;
        const width = window.innerWidth;
        const height = window.innerHeight;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const count = big ? 220 : 120;
        for (let i = 0; i < count; i++) {
            // Zwei Fontänen von links und rechts unten, die zur Mitte hin schießen.
            const fromLeft = i % 2 === 0;
            const angle = (fromLeft ? -60 : -120) * (Math.PI / 180) + (Math.random() - 0.5) * 0.9;
            const speed = 600 + Math.random() * 600;
            particles.current.push({
                x: fromLeft ? width * 0.1 : width * 0.9,
                y: height * 0.9,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: 6 + Math.random() * 6,
                rotation: Math.random() * Math.PI * 2,
                spin: (Math.random() - 0.5) * 12,
                color: COLORS[Math.floor(Math.random() * COLORS.length)],
                life: 0,
            });
        }

        const step = (time: number) => {
            const dt = Math.min(0.05, (time - lastTime.current) / 1000 || 0.016);
            lastTime.current = time;
            ctx.clearRect(0, 0, width, height);

            particles.current = particles.current.filter((p) => p.life < LIFETIME && p.y < height + 40);
            particles.current.forEach((p) => {
                p.life += dt;
                p.vy += GRAVITY * dt;
                p.vx *= 1 - 0.8 * dt; // Luftwiderstand
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.rotation += p.spin * dt;

                ctx.save();
                ctx.globalAlpha = Math.max(0, Math.min(1, (LIFETIME - p.life) / 0.6));
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rotation);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
                ctx.restore();
            });

            if (particles.current.length > 0) {
                frame.current = requestAnimationFrame(step);
            } else {
                ctx.clearRect(0, 0, width, height);
                frame.current = null;
            }
        };

        if (frame.current === null) {
            lastTime.current = performance.now();
            frame.current = requestAnimationFrame(step);
        }
    }, [burst, big]);

    useEffect(
        () => () => {
            if (frame.current !== null) cancelAnimationFrame(frame.current);
        },
        []
    );

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            style={{
                position: 'fixed',
                inset: 0,
                width: '100vw',
                height: '100vh',
                pointerEvents: 'none',
                zIndex: 2000,
                margin: 0,
            }}
        />
    );
};

export default Confetti;
