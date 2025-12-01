import React from 'react';
import { motion } from 'framer-motion';

const SpeedGauge = ({ speed, label, sublabel, max = 100, icon, color = '#00ff88' }) => {
    const percentage = Math.min((speed / max) * 100, 100);

    return (
        <div className="speed-gauge">
            <div className="gauge-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '1rem' }}>
                <span style={{ fontSize: '1.5rem', color: color }}>{icon}</span>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                    <div className="gauge-label" style={{ fontSize: '0.9rem', fontWeight: '700', color: '#fff', lineHeight: '1' }}>{label}</div>
                    {sublabel && <div className="gauge-sublabel" style={{ fontSize: '0.6rem', color: '#666', letterSpacing: '1px' }}>{sublabel}</div>}
                </div>
            </div>

            <div className="gauge-value" style={{ color: color }}>
                {speed.toFixed(1)} <span className="unit">Mbps</span>
            </div>

            <div className="gauge-bar-container">
                <motion.div
                    className="gauge-bar-fill"
                    style={{ background: color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ type: "spring", stiffness: 50 }}
                />
            </div>
        </div>
    );
};

export default SpeedGauge;
