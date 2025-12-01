const QualityScore = ({ latency, jitter, packetLoss, labels }) => {
    // Calculate Score
    let score = 100;
    let grade = 'A+';
    let color = 'var(--accent-primary)';

    if (latency > 50) score -= 10;
    if (latency > 100) score -= 20;
    if (latency > 200) score -= 30;

    if (jitter > 10) score -= 10;
    if (jitter > 30) score -= 20;

    if (packetLoss > 0) score -= 20;
    if (packetLoss > 1) score -= 30;
    if (packetLoss > 5) score = 0;

    if (score >= 95) { grade = 'A+'; color = '#22c55e'; }
    else if (score >= 90) { grade = 'A'; color = '#22c55e'; }
    else if (score >= 80) { grade = 'B'; color = '#3b82f6'; }
    else if (score >= 70) { grade = 'C'; color = '#eab308'; }
    else if (score >= 60) { grade = 'D'; color = '#f97316'; }
    else { grade = 'F'; color = '#ef4444'; }

    return (
        <div className="quality-card">
            <div className="quality-header">{labels?.networkQuality || 'КАЧЕСТВО СЕТИ'}</div>
            <div className="quality-grade" style={{ color: color }}>{grade}</div>
            <div className="quality-details">
                <div className="q-item">
                    <span>{labels?.packetLoss || 'Потери пакетов'}:</span>
                    <span style={{ color: packetLoss > 0 ? '#ef4444' : '#fff' }}>{packetLoss.toFixed(1)}%</span>
                </div>
                <div className="q-item">
                    <span>{labels?.stability || 'Стабильность'}:</span>
                    <span>{score}%</span>
                </div>
            </div>
        </div>
    );
};

export default QualityScore;
