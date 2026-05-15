/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { useState, useEffect, useRef } from 'react';
import { AssetsLoaded } from '../types';

/**
 * Custom hook to manage loading all game assets (images and audio).
 * It returns the loaded status and refs to the loaded assets.
 */
export function useGameAssets() {
    const batImageRef = useRef(new Image());
    const batsmanImageRef = useRef(new Image());
    const dhBatsmanImageRef = useRef(new Image());
    const ballImageRef = useRef(new Image());
    const grassImageRef = useRef(new Image());
    const [assetsLoaded, setAssetsLoaded] = useState<AssetsLoaded>({ bat: true, batsman: true, dhBatsman: true, ball: true, grass: true, all: true });

    const batHitSoundRef = useRef<HTMLAudioElement | null>(null);
    const wicketSoundRef = useRef<HTMLAudioElement | null>(null);

    useEffect(() => {
        // Preload sounds
        batHitSoundRef.current = new Audio('https://storage.googleapis.com/gemini-95-icons/bathit.mp3');
        batHitSoundRef.current.preload = 'auto';
        wicketSoundRef.current = new Audio('https://storage.googleapis.com/gemini-95-icons/wicket.m4a');
        wicketSoundRef.current.preload = 'auto';
    }, []);

    return {
        assetsLoaded,
        batImageRef,
        batsmanImageRef,
        dhBatsmanImageRef,
        ballImageRef,
        grassImageRef,
        batHitSoundRef,
        wicketSoundRef
    };
}