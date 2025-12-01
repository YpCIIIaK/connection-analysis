import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

const PingChart = ({ data, isPaused, onTogglePause }) => {
    if (!data || data.length === 0) return <div className="chart-placeholder">Waiting for data...</div>;

    // If paused, we might want to show a static view or allow scrolling. 
    // For now, we just stop updating the data passed to this component from the parent,
    // but here we can add visual indicators.

    return (
        <div className="chart-wrapper" style={{ position: 'relative', width: '100%', height: 300 }}>
            <div className="chart-controls" style={{ position: 'absolute', top: 10, right: 10, zIndex: 10 }}>
                <button
                    onClick={onTogglePause}
                    style={{
                        background: isPaused ? '#ff4444' : '#444',
                        color: '#fff',
                        border: 'none',
                        padding: '5px 10px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.8rem'
                    }}
                >
                    {isPaused ? '▶ ПРОДОЛЖИТЬ' : '⏸ ПАУЗА'}
                </button>
            </div>
            <ResponsiveContainer>
                <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis
                        dataKey="time"
                        domain={['dataMin', 'dataMax']}
                        type="number"
                        tickFormatter={(unixTime) => new Date(unixTime).toLocaleTimeString()}
                        hide={false}
                        stroke="#666"
                    />
                    <YAxis stroke="#888" />
                    <Tooltip
                        contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid #444', borderRadius: '8px' }}
                        itemStyle={{ color: '#00ff88' }}
                        labelFormatter={(label) => new Date(label).toLocaleTimeString()}
                    />
                    <Line
                        type="monotone"
                        dataKey="latency"
                        stroke="#00ff88"
                        strokeWidth={1}
                        dot={false}
                        activeDot={{ r: 4 }}
                        isAnimationActive={false}
                        name="Latency"
                    />
                    <Line
                        type="monotone"
                        dataKey="avgLatency"
                        stroke="#00ccff"
                        strokeWidth={2}
                        dot={false}
                        isAnimationActive={false}
                        name="Avg (10s)"
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
};

export default PingChart;
