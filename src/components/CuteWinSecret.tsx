import React, { useEffect, useState } from 'react';

const emojis = ['🎈', '✨', '💖', '🍭', '🌸', '🏆', '🎉', '🦋', '⭐', '🌈'];

const CuteWinSecret: React.FC = () => {
    const [particles, setParticles] = useState<{ id: number; emoji: string; left: string; animationDuration: string; delay: string }[]>([]);

    useEffect(() => {
        const newParticles = Array.from({ length: 50 }).map((_, i) => ({
            id: i,
            emoji: emojis[Math.floor(Math.random() * emojis.length)],
            left: `${Math.random() * 100}%`,
            animationDuration: `${3 + Math.random() * 4}s`,
            delay: `${Math.random() * 2}s`,
        }));
        setParticles(newParticles);
    }, []);

    return (
        <div className="cute-win-secret">
            {particles.map((p) => (
                <div
                    key={p.id}
                    className="floating-emoji"
                    style={{
                        left: p.left,
                        animationDuration: p.animationDuration,
                        animationDelay: p.delay,
                    }}
                >
                    {p.emoji}
                </div>
            ))}
            <div className="secret-message">
                <h3>Secret Unlocked!</h3>
                <p>You are the cutest MFS! 🏆</p>
                <div className="bouncing-bear">🐻💕🐰</div>
            </div>
        </div>
    );
};

export default CuteWinSecret;
