/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import { PlayerCharacter, ThemeId } from '../types';
import { THEMES } from '../constants';

interface PlayerSelectProps {
    onPlayerSelect: (player: PlayerCharacter, theme: ThemeId) => void;
    spImage: HTMLImageElement;
    dhImage: HTMLImageElement;
}

const characters: { id: PlayerCharacter, name: string, emoji: string }[] = [
    { id: 'SP', name: 'Beary', emoji: '🐻' },
    { id: 'DH', name: 'Bunny', emoji: '🐰' },
    { id: 'JUN', name: 'Jun', emoji: '🦊' },
    { id: 'JA3FAR', name: 'Ja3far', emoji: '🦁' },
    { id: 'KIRA', name: 'Kira', emoji: '🐶' },
    { id: 'HARRY', name: 'Harry', emoji: '🦉' },
    { id: 'WINTER', name: 'Winter', emoji: '🐺' },
    { id: 'LAYAN', name: 'Layan', emoji: '🐱' },
    { id: 'REXA', name: 'Rexa', emoji: '🦖' },
    { id: 'DANI', name: 'Dani', emoji: '🐯' },
    { id: 'RUBI', name: 'Rubi', emoji: '🦄' },
    { id: 'RURI', name: 'Ruri', emoji: '🐼' },
    { id: 'KAN', name: 'Kan', emoji: '🐨' },
    { id: 'DAKMANAH', name: 'Dakmanah', emoji: '🐸' }
];

const PlayerSelect: React.FC<PlayerSelectProps> = ({ onPlayerSelect }) => {
    const [selectedTheme, setSelectedTheme] = useState<ThemeId>('SPRING');

    return (
        <div className="player-select-overlay" style={{ overflowY: 'auto' }}>
            <div className="player-select-container">
                <h2 className="player-select-title">Choose Theme</h2>
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '20px', flexWrap: 'wrap' }}>
                    {(Object.keys(THEMES) as ThemeId[]).map(themeId => (
                        <div 
                            key={themeId} 
                            onClick={() => setSelectedTheme(themeId)}
                            style={{ 
                                padding: '8px 12px', 
                                borderRadius: '15px', 
                                background: selectedTheme === themeId ? THEMES[themeId].pitch : '#eee',
                                border: `2px solid ${selectedTheme === themeId ? '#4a4a4a' : 'transparent'}`,
                                cursor: 'pointer',
                                fontWeight: 'bold'
                            }}
                        >
                            {THEMES[themeId].emoji} {THEMES[themeId].name}
                        </div>
                    ))}
                </div>

                <h2 className="player-select-title">Choose Your Player</h2>
                <div className="player-options" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '15px', maxHeight: '40vh', overflowY: 'auto', padding: '10px' }}>
                    {characters.map((char) => (
                        <div key={char.id} className="player-card" onClick={() => onPlayerSelect(char.id, selectedTheme)} role="button" tabIndex={0} aria-label={`Select player ${char.name}`}>
                            <span className="emoji">{char.emoji}</span>
                            <div className="player-name">{char.name}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default PlayerSelect;
