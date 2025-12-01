import React from 'react';

const StatsCard = ({ title, value, unit, icon }) => {
    return (
        <div className="stats-card">
            <div className="stats-icon">{icon}</div>
            <div className="stats-info">
                <div className="stats-title">{title}</div>
                <div className="stats-value">
                    {value} <span className="stats-unit">{unit}</span>
                </div>
            </div>
        </div>
    );
};

export default StatsCard;
