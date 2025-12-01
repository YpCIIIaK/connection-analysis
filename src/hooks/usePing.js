import { useState, useEffect, useRef, useCallback } from 'react';

export const usePing = (url = 'https://1.1.1.1/cdn-cgi/trace', interval = 1000) => {
    const [latency, setLatency] = useState(null);
    const [jitter, setJitter] = useState(0);
    const [avgLatency, setAvgLatency] = useState(null);
    const [avgJitter, setAvgJitter] = useState(null);
    const [isPinging, setIsPinging] = useState(false);
    const [history, setHistory] = useState([]);
    const timerRef = useRef(null);
    const lastLatencyRef = useRef(null);
    const bufferRef = useRef([]); // Store recent readings for averaging

    const [stableAvgLatency, setStableAvgLatency] = useState(null);
    const [stableAvgJitter, setStableAvgJitter] = useState(null);
    const updateCounterRef = useRef(0);

    const ping = useCallback(async () => {
        const start = performance.now();
        try {
            await fetch(`${url}?t=${start}`, { mode: 'no-cors', cache: 'no-store' });
            const end = performance.now();
            const currentLatency = Math.round(end - start);

            setLatency(currentLatency);

            let currentJitter = 0;
            if (lastLatencyRef.current !== null) {
                currentJitter = Math.abs(currentLatency - lastLatencyRef.current);
                setJitter(prev => Math.round(prev * 0.7 + currentJitter * 0.3));
            }
            lastLatencyRef.current = currentLatency;

            // Update buffer for averaging (last 10 seconds approx)
            bufferRef.current = [...bufferRef.current, { latency: currentLatency, jitter: currentJitter }];
            if (bufferRef.current.length > 10) bufferRef.current.shift();

            // Calculate averages
            if (bufferRef.current.length > 0) {
                const totalLat = bufferRef.current.reduce((acc, curr) => acc + curr.latency, 0);
                const totalJit = bufferRef.current.reduce((acc, curr) => acc + curr.jitter, 0);
                const newAvgLat = Math.round(totalLat / bufferRef.current.length);
                const newAvgJit = Math.round(totalJit / bufferRef.current.length);

                setAvgLatency(newAvgLat);
                setAvgJitter(newAvgJit);

                // Update stable display averages every 3 seconds (approx 3 calls)
                updateCounterRef.current += 1;
                if (updateCounterRef.current % 3 === 0) {
                    setStableAvgLatency(newAvgLat);
                    setStableAvgJitter(newAvgJit);
                }
            }

            setHistory(prev => {
                const newHistory = [...prev, { time: Date.now(), latency: currentLatency, avgLatency: Math.round(bufferRef.current.reduce((acc, curr) => acc + curr.latency, 0) / bufferRef.current.length) }];
                if (newHistory.length > 300) newHistory.shift(); // Keep 5 minutes of history (assuming 1s interval)
                return newHistory;
            });

        } catch (error) {
            console.error("Ping failed", error);
        }
    }, [url]);

    const startPing = useCallback(() => {
        if (isPinging) return;
        setIsPinging(true);
        ping();
        timerRef.current = setInterval(ping, interval);
    }, [isPinging, interval, ping]);

    const stopPing = useCallback(() => {
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }
        setIsPinging(false);
    }, []);

    useEffect(() => {
        return () => stopPing();
    }, [stopPing]);

    return { latency, jitter, avgLatency, avgJitter, stableAvgLatency, stableAvgJitter, isPinging, history, startPing, stopPing };
};
