import { useState, useEffect } from 'react';
import { usePing } from './hooks/usePing';
import { useSpeedTest } from './hooks/useSpeedTest';
import { useISP } from './hooks/useISP';
import { useSystemInfo } from './hooks/useSystemInfo';
import { usePacketLoss } from './hooks/usePacketLoss';
import { useServiceLatency } from './hooks/useServiceLatency';
import PingChart from './components/PingChart';
import SpeedGauge from './components/SpeedGauge';
import StatsCard from './components/StatsCard';
import QualityScore from './components/QualityScore';
import { translations } from './translations';
import './App.css';

function App() {
    const { latency, jitter, avgLatency, avgJitter, stableAvgLatency, stableAvgJitter, history, startPing, stopPing, isPinging } = usePing();
    const { downloadSpeed, uploadSpeed, isTesting, progress, status, startTest } = useSpeedTest();
    const { isp, ip, location } = useISP();
    const { os, browser } = useSystemInfo();
    const { packetLoss, isChecking: isCheckingLoss, checkPacketLoss } = usePacketLoss();
    const { services } = useServiceLatency();

    const [isChartPaused, setIsChartPaused] = useState(false);
    const [frozenHistory, setFrozenHistory] = useState([]);
    const [lang, setLang] = useState('ru'); // Default language

    const t = translations[lang];

    // Auto-start ping on mount
    useEffect(() => {
        startPing();
        checkPacketLoss();
        return () => stopPing();
    }, [startPing, stopPing, checkPacketLoss]);

    // Derived state for chart data
    const chartData = isChartPaused ? frozenHistory : history;

    const togglePause = () => {
        if (!isChartPaused) {
            setFrozenHistory(history);
        }
        setIsChartPaused(!isChartPaused);
    };

    return (
        <div className="app-container">
            <div className="lang-switcher">
                <button className={lang === 'ru' ? 'active' : ''} onClick={() => setLang('ru')}>RU</button>
                <button className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')}>EN</button>
            </div>

            <main className="dashboard-grid">
                {/* Top Row: Gauges & Big Start Button */}
                <section className="speed-test-area">
                    <div className="gauge-wrapper">
                        <SpeedGauge speed={downloadSpeed} label={t.download} sublabel="DOWNLOAD" max={100} icon="↓" color="var(--accent-secondary)" />
                    </div>

                    <div className="control-center">
                        <button
                            className={`start-btn-large ${isTesting ? 'testing' : ''}`}
                            onClick={startTest}
                            disabled={isTesting}
                        >
                            {isTesting ? (
                                <div className="testing-indicator">
                                    <span className="spinner"></span>
                                    <span>{status === 'download' ? t.download : status === 'upload' ? t.upload : t.finished}</span>
                                </div>
                            ) : t.start}
                        </button>
                        <div className="test-status">
                            {isTesting ? `${Math.round(progress)}%` : t.ready}
                        </div>
                    </div>

                    <div className="gauge-wrapper">
                        <SpeedGauge speed={uploadSpeed} label={t.upload} sublabel="UPLOAD" max={50} icon="↑" color="var(--accent-primary)" />
                    </div>
                </section>

                {/* Info & Quality Grid */}
                <div className="mid-grid">
                    {/* System Info Panel */}
                    <section className="info-panel">
                        <div className="info-grid">
                            <div className="info-item">
                                <span className="info-label">{t.computerName}</span>
                                <span className="info-value">{t.hiddenBrowser}</span>
                            </div>
                            <div className="info-item">
                                <span className="info-label">{t.os}</span>
                                <span className="info-value">{os}</span>
                            </div>
                            <div className="info-item">
                                <span className="info-label">{t.browser}</span>
                                <span className="info-value">{browser}</span>
                            </div>
                            <div className="info-item">
                                <span className="info-label">{t.location}</span>
                                <span className="info-value">{location || t.determining}</span>
                            </div>
                            <div className="info-item">
                                <span className="info-label">{t.provider}</span>
                                <span className="info-value">{isp}</span>
                            </div>
                            <div className="info-item">
                                <span className="info-label">{t.ip}</span>
                                <span className="info-value">{ip}</span>
                            </div>
                        </div>
                    </section>

                    {/* Quality Score Card */}
                    <QualityScore
                        latency={stableAvgLatency || 0}
                        jitter={stableAvgJitter || 0}
                        packetLoss={packetLoss}
                        labels={{
                            networkQuality: t.networkQuality,
                            packetLoss: t.packetLoss,
                            stability: t.stability
                        }}
                    />
                </div>

                {/* Stats Strip */}
                <section className="stats-strip">
                    <StatsCard
                        title={t.pingLive}
                        value={latency || '--'}
                        unit="ms"
                        icon="⚡"
                    />
                    <StatsCard
                        title={t.pingAvg}
                        value={stableAvgLatency || '--'}
                        unit="ms"
                        icon="📊"
                    />
                    <StatsCard
                        title={t.jitter}
                        value={stableAvgJitter || '--'}
                        unit="ms"
                        icon="〰️"
                    />
                    <StatsCard
                        title={t.packetLoss}
                        value={isCheckingLoss ? '...' : packetLoss.toFixed(1)}
                        unit="%"
                        icon="❌"
                    />
                </section>

                {/* Service Latency Dashboard */}
                <section className="services-panel">
                    <h3>{t.serviceAvailability}</h3>
                    <div className="services-grid">
                        {services.map(s => (
                            <div key={s.name} className="service-card">
                                <div className="service-header">
                                    <span className="service-name">{s.name}</span>
                                    <span className={`status-dot ${s.latency && s.latency < 150 ? 'online' : 'offline'}`}></span>
                                </div>
                                <div className={`service-ping ${s.latency < 50 ? 'good' : s.latency < 150 ? 'ok' : 'bad'}`}>
                                    {s.latency !== null ? `${s.latency} ms` : s.status === 'error' ? 'ERR' : '...'}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Bottom Row: Detailed Graph */}
                <section className="graph-area">
                    <div className="graph-header">
                        <h3>{t.latencyMonitor}</h3>
                        <div className="graph-legend">
                            <span className="legend-item"><span className="dot green"></span> {t.live}</span>
                            <span className="legend-item"><span className="dot blue"></span> {t.average}</span>
                        </div>
                        <button className="pause-btn" onClick={togglePause}>
                            {isChartPaused ? t.resume : t.pause}
                        </button>
                    </div>
                    <div className="chart-container-main">
                        <PingChart
                            data={chartData}
                            isPaused={isChartPaused}
                            onTogglePause={togglePause}
                        />
                    </div>
                </section>
            </main>
        </div>
    );
}

export default App;
