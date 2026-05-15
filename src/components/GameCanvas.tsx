/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useEffect, useRef, useLayoutEffect, useState } from 'react';
import { Ball, Batsman, Bat, Stumps, GameState, ShotDirection, AssetsLoaded, PlayerCharacter, ThemeId } from '../types';
import {
    THEMES, STUMPS_COLOR, BALL_FALLBACK_COLOR, BAT_FALLBACK_COLOR, BATSMAN_FALLBACK_COLOR, CREASE_COLOR,
    BALL_RADIUS, BALL_SPRITE_DISPLAY_WIDTH,
    STUMPS_HEIGHT, STUMPS_WIDTH, NUM_STUMPS, STUMP_GAP,
    BAT_SPRITE_DISPLAY_WIDTH, BAT_SPRITE_DISPLAY_HEIGHT, BATSMAN_SPRITE_DISPLAY_WIDTH, BATSMAN_SPRITE_DISPLAY_HEIGHT,
    FALLBACK_BAT_WIDTH, FALLBACK_BAT_HEIGHT, FALLBACK_BATSMAN_WIDTH, FALLBACK_BATSMAN_HEIGHT,
    CANVAS_WIDTH, CANVAS_HEIGHT, BAT_VISUAL_OFFSET_X, TRAIL_LENGTH
} from '../constants';

interface GameCanvasProps {
    canvasRef: React.RefObject<HTMLCanvasElement>;
    ball: Ball | null;
    batsman: Batsman | null;
    bat: Bat | null;
    stumps: Stumps | null;
    gameState: GameState;
    shotDirection: ShotDirection;
    assetsLoaded: AssetsLoaded;
    batImage: HTMLImageElement;
    batsmanImage: HTMLImageElement;
    ballImage: HTMLImageElement;
    grassImage: HTMLImageElement;
    playerCharacter: PlayerCharacter | null;
    themeId: ThemeId;
}

const GameCanvas: React.FC<GameCanvasProps> = ({
    canvasRef, ball, batsman, bat, stumps, gameState, shotDirection,
    assetsLoaded, batImage, batsmanImage, ballImage, grassImage, playerCharacter, themeId
}) => {
    const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
    const [time, setTime] = useState(Date.now());

    useEffect(() => {
        let handle: number;
        const tick = () => {
            setTime(Date.now());
            handle = requestAnimationFrame(tick);
        };
        handle = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(handle);
    }, []);

    useLayoutEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const handleResize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };

        window.addEventListener('resize', handleResize);
        handleResize(); // Set initial size

        return () => window.removeEventListener('resize', handleResize);
    }, [canvasRef]);


    useEffect(() => {
        if (canvasRef.current) {
            ctxRef.current = canvasRef.current.getContext('2d');
        }
    }, [canvasRef]);

    // Drawing functions, now internal to GameCanvas
    const drawField = (ctx: CanvasRenderingContext2D, cGrassImage: HTMLImageElement) => {
        const currentTheme = THEMES[themeId] || THEMES['SPRING'];
        ctx.fillStyle = currentTheme.field;
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

        const elapsed = time / 1000;

        // Subtle drifting clouds in the background (very faint)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        for (let i = 0; i < 4; i++) {
            const baseX = (i * 300 + elapsed * 15) % (ctx.canvas.width + 300) - 150;
            const baseY = 80 + (i % 3) * 60;
            ctx.beginPath();
            ctx.ellipse(baseX, baseY, 90, 45, 0, 0, Math.PI * 2);
            ctx.ellipse(baseX + 45, baseY - 20, 65, 55, 0, 0, Math.PI * 2);
            ctx.ellipse(baseX - 45, baseY - 15, 55, 45, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        // Draw some cute scattered flowers for texture
        for (let i = 0; i < 20; i++) {
           const cx = (Math.sin(i * 123) * 0.5 + 0.5) * ctx.canvas.width;
           const cy = (Math.cos(i * 321) * 0.5 + 0.5) * ctx.canvas.height;
           const pulse = Math.sin(elapsed * 2 + i) * 1.5;
           
           // Flower petals
           ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.5)' : currentTheme.pitch; // blend with theme pitch color
           for (let j = 0; j < 5; j++) {
               ctx.beginPath();
               ctx.arc(cx + Math.cos(j * Math.PI * 2 / 5) * (8 + pulse), cy + Math.sin(j * Math.PI * 2 / 5) * (8 + pulse), 6 + pulse/2, 0, Math.PI * 2);
               ctx.fill();
           }
           // Flower center
           ctx.fillStyle = currentTheme.line;
           ctx.beginPath();
           ctx.arc(cx, cy, 5, 0, Math.PI * 2);
           ctx.fill();
        }

        // Little floating butterflies/sparkles
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        for (let i = 0; i < 12; i++) {
            const bx = ((Math.sin(i * 543) + 1) / 2) * ctx.canvas.width + Math.sin(elapsed + i) * 30;
            const by = ctx.canvas.height - (((elapsed * 40 + i * 150) % (ctx.canvas.height + 100)));
            
            ctx.beginPath();
            const flap = Math.sin(elapsed * 15 + i) * 6; // wing flap
            ctx.moveTo(bx, by);
            ctx.lineTo(bx - 8, by - flap);
            ctx.lineTo(bx - 8, by + flap);
            ctx.fill();

            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.lineTo(bx + 8, by - flap);
            ctx.lineTo(bx + 8, by + flap);
            ctx.fill();
        }
    };

    const drawPitch = (ctx: CanvasRenderingContext2D, cStumps: Stumps | null) => {
        if (!cStumps) return;

        const currentTheme = THEMES[themeId] || THEMES['SPRING'];
        const pX = CANVAS_WIDTH * 0.2;
        const pW = CANVAS_WIDTH * 0.6;
        const pY = 50;
        const pH = CANVAS_HEIGHT - 100;

        // Draw the brown pitch rectangle first
        ctx.fillStyle = currentTheme.pitch;
        ctx.fillRect(pX, pY, pW, pH);

        // Then draw the white crease lines on top
        ctx.strokeStyle = currentTheme.line;
        ctx.lineWidth = 2;
        const popY = cStumps.y + STUMPS_HEIGHT + 5;
        ctx.beginPath(); ctx.moveTo(pX, popY); ctx.lineTo(pX + pW, popY); ctx.stroke();
        const retL = 80;
        ctx.beginPath(); ctx.moveTo(pX, popY); ctx.lineTo(pX, popY + retL); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(pX + pW, popY); ctx.lineTo(pX + pW, popY + retL); ctx.stroke();
        const bowlY = CANVAS_HEIGHT - (cStumps.y + STUMPS_HEIGHT + 5);
        ctx.beginPath(); ctx.moveTo(pX, bowlY); ctx.lineTo(pX + pW, bowlY); ctx.stroke();
    };

    const drawStumps = (ctx: CanvasRenderingContext2D, cStumps: Stumps | null) => {
        if (!cStumps) return;
        ctx.fillStyle = cStumps.hit ? '#FF8B94' : STUMPS_COLOR; // Pastel pink/coral for hit
        const cornerRadius = 6;
        for (let i = 0; i < NUM_STUMPS; i++) {
            // Draw rounded rects for cute stumps
            ctx.beginPath();
            ctx.roundRect(cStumps.x + i * (STUMPS_WIDTH + STUMP_GAP), cStumps.y, STUMPS_WIDTH, STUMPS_HEIGHT, cornerRadius);
            ctx.fill();
        }
        if (!cStumps.hit) { // Draw cute bails
            ctx.beginPath();
            ctx.lineCap = 'round';
            ctx.moveTo(cStumps.x, cStumps.y);
            ctx.lineTo(cStumps.x + (NUM_STUMPS * STUMPS_WIDTH + (NUM_STUMPS - 1) * STUMP_GAP) - STUMPS_WIDTH, cStumps.y);
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 4; // Make bails thicker and white
            ctx.stroke();
        }
    };

    const drawBatsman = (ctx: CanvasRenderingContext2D, cBatsman: Batsman | null, cBat: Bat | null, cShotDir: ShotDirection) => {
        if (!cBatsman || !cBat) return;

        ctx.save();
        const bounce = Math.sin(Date.now() / 200) * 3;
        ctx.translate(cBatsman.x, cBatsman.y + bounce);

        const charData: Record<string, { emoji: string, skin: string, shirt: string }> = {
            'SP': { emoji: '🐻', skin: '#B5651D', shirt: '#9DE0AD' },
            'DH': { emoji: '🐰', skin: '#FFFFFF', shirt: '#FFB7B2' },
            'JUN': { emoji: '🦊', skin: '#F18F01', shirt: '#FFD166' },
            'JA3FAR': { emoji: '🦁', skin: '#F3A712', shirt: '#F25F5C' },
            'KIRA': { emoji: '🐶', skin: '#DDB65D', shirt: '#70C1B3' },
            'HARRY': { emoji: '🦉', skin: '#A49694', shirt: '#50514F' },
            'WINTER': { emoji: '🐺', skin: '#9EA3B0', shirt: '#247BA0' },
            'LAYAN': { emoji: '🐱', skin: '#FCC8B2', shirt: '#F08080' },
            'REXA': { emoji: '🦖', skin: '#7EA16B', shirt: '#7DCE82' },
            'DANI': { emoji: '🐯', skin: '#F48C06', shirt: '#EFE9AE' },
            'RUBI': { emoji: '🦄', skin: '#FFD6FF', shirt: '#E7C6FF' },
            'RURI': { emoji: '🐼', skin: '#FFFFFF', shirt: '#2B2D42' },
            'KAN': { emoji: '🐨', skin: '#A8B2C1', shirt: '#8D99AE' },
            'DAKMANAH': { emoji: '🐸', skin: '#80B918', shirt: '#55A630' }
        };

        const activeChar = charData[playerCharacter || 'SP'] || charData['SP'];
        
        // Cute color palette
        const skinColor = activeChar.skin; 
        const outlineColor = '#4a4a4a';
        const shirtColor = activeChar.shirt; 
        const pantsColor = '#FFFFFF';

        ctx.strokeStyle = outlineColor;
        ctx.lineWidth = 3;

        // Legs (Cricket Pads)
        ctx.fillStyle = '#FFFFFF';
        
        // Left Leg
        ctx.beginPath();
        ctx.roundRect(-16, 20, 12, 18, 5);
        ctx.fill(); ctx.stroke();
        
        // Right Leg
        ctx.beginPath();
        ctx.roundRect(4, 20, 12, 18, 5);
        ctx.fill(); ctx.stroke();

        // Body (Shirt)
        ctx.fillStyle = shirtColor;
        ctx.beginPath();
        ctx.roundRect(-22, -15, 44, 40, 15);
        ctx.fill(); ctx.stroke();

        // Pants bottom
        ctx.fillStyle = pantsColor;
        ctx.beginPath();
        ctx.roundRect(-22, 15, 44, 10, {tl: 0, tr: 0, bl: 15, br: 15} as any);
        ctx.fill(); ctx.stroke();

        // Left Arm (idle)
        ctx.fillStyle = shirtColor;
        ctx.beginPath();
        ctx.roundRect(-28, -10, 14, 26, 7);
        ctx.fill(); ctx.stroke();
        
        // Right Arm (reaching for bat)
        ctx.save();
        ctx.translate(20, -10);
        ctx.rotate(-Math.PI / 6);
        ctx.beginPath();
        ctx.roundRect(-7, 0, 14, 30, 7);
        ctx.fill(); ctx.stroke();
        ctx.restore();

        // Hands
        ctx.fillStyle = skinColor;
        ctx.beginPath();
        ctx.arc(-21, 18, 7, 0, Math.PI * 2); // left hand
        ctx.fill(); ctx.stroke();
        
        ctx.beginPath();
        ctx.arc(BAT_VISUAL_OFFSET_X - 5, -5, 7, 0, Math.PI * 2); // right hand
        ctx.fill(); ctx.stroke();

        // Head Emoji
        ctx.font = '65px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(activeChar.emoji, 0, -35);

        // Draw Bat
        ctx.save();
        let angle = 0;
        if (cBat.swinging) {
            angle = cBat.swingAngle;
        } else {
            if (cShotDir === 'LEG') angle = Math.PI / 10;
            else if (cShotDir === 'OFF') angle = -Math.PI / 10;
        }
        ctx.translate(BAT_VISUAL_OFFSET_X, 0); 
        ctx.rotate(angle);
        
        ctx.font = '50px sans-serif';
        const batVisualOffsetY = (BATSMAN_SPRITE_DISPLAY_HEIGHT / 2) - 25;
        ctx.fillText('🏏', 0, batVisualOffsetY - 25);
        ctx.restore();

        ctx.restore();
    };

    const drawBall = (ctx: CanvasRenderingContext2D, cBall: Ball | null) => {
        if (!cBall) return;
        
        // --- Draw Shadow (only when in the air) ---
        if (cBall.z > 0) {
            const shadowOpacity = Math.max(0, 0.2 - cBall.z / 300);
            const shadowRadius = Math.max(1, cBall.radius - cBall.z / 20) * 1.5;
            const shadowY = cBall.y + cBall.radius; // Shadow is on the "ground"
            if (shadowRadius > 0) {
                ctx.beginPath();
                ctx.ellipse(cBall.x, shadowY, shadowRadius * 1.5, shadowRadius * 0.7, 0, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(0, 0, 0, ${shadowOpacity})`;
                ctx.fill();
            }
        }

        // --- Draw Cute Trail ---
        if (gameState === 'BALL_IN_PLAY' && cBall.trail) {
            cBall.trail.forEach((p, index) => {
                const trailProgress = index / TRAIL_LENGTH;
                const opacity = trailProgress * 0.4; 
                const radius = p.radius * trailProgress;
                if (radius > 0.5) {
                    ctx.beginPath();
                    ctx.arc(p.x, p.y - p.z, radius, 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
                    ctx.fill();
                    // Draw little sparkle trails
                    if (index % 3 === 0) {
                        ctx.fillStyle = `rgba(255, 211, 182, ${opacity * 1.5})`;
                        ctx.beginPath();
                        ctx.arc(p.x + (Math.random()*10-5), p.y - p.z + (Math.random()*10-5), radius * 0.5, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
            });
        }
        
        // --- Draw Ball (Cute fluffy circle) ---
        const visualRadius = BALL_RADIUS + cBall.z * 0.5;
        const visualY = cBall.y - cBall.z;

        ctx.beginPath();
        ctx.arc(cBall.x, visualY, visualRadius, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#FF8B94';
        ctx.stroke();
        ctx.closePath();
    };

    useEffect(() => {
        const ctx = ctxRef.current;
        const canvas = canvasRef.current;
        if (!ctx || !canvas || !assetsLoaded.all) {
             if (ctx) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                drawField(ctx, grassImage);
             }
            return;
        }

        const gameAreaXOffset = (canvas.width - CANVAS_WIDTH) / 2;
        const gameAreaYOffset = (canvas.height - CANVAS_HEIGHT) / 2; // Center vertically
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawField(ctx, grassImage);

        ctx.save();
        ctx.translate(gameAreaXOffset, gameAreaYOffset);

        // --- Draw elements within the virtual game area ---
        drawPitch(ctx, stumps);
        drawStumps(ctx, stumps);
        drawBatsman(ctx, batsman, bat, shotDirection);

        // Draw ball only when it's part of the core bowling/hitting action
        if (ball && (gameState === 'BOWLING' || gameState === 'HITTING')) {
            drawBall(ctx, ball);
        }
        
        ctx.restore();
        
        // --- Draw elements in screen space (like the ball in play) ---
        if (ball && (gameState === 'BALL_IN_PLAY' || gameState === 'BALL_DEAD' || gameState === 'OUT')) {
            // Translate the ball's and its trail's virtual coordinates to screen coordinates
            const screenSpaceBall = {
                ...ball,
                x: ball.x + gameAreaXOffset,
                y: ball.y + gameAreaYOffset,
                trail: ball.trail.map(p => ({
                    ...p,
                    x: p.x + gameAreaXOffset,
                    y: p.y + gameAreaYOffset,
                })),
            };
            drawBall(ctx, screenSpaceBall);
        }


    }, [time, ball, batsman, bat, stumps, gameState, shotDirection, assetsLoaded, batImage, batsmanImage, ballImage, grassImage, canvasRef]);

    return (
        <canvas
            ref={canvasRef}
            aria-label="Cricket game animation"
        />
    );
};

export default GameCanvas;