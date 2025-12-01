import { useState, useCallback } from 'react';

export const usePacketLoss = () => {
    const [packetLoss, setPacketLoss] = useState(0);
    const [isChecking, setIsChecking] = useState(false);

    const checkPacketLoss = useCallback(async () => {
        if (isChecking) return;
        setIsChecking(true);
        setPacketLoss(0);

        const totalPings = 20;
        let lost = 0;
        const url = 'https://1.1.1.1/cdn-cgi/trace'; // Reliable endpoint

        // We send requests in small bursts to avoid browser throttling but fast enough to stress test
        const batchSize = 5;

        for (let i = 0; i < totalPings; i += batchSize) {
            const promises = [];
            for (let j = 0; j < batchSize; j++) {
                const p = new Promise(async (resolve) => {
                    const controller = new AbortController();
                    const timeoutId = setTimeout(() => controller.abort(), 2000); // 2s timeout = lost packet

                    try {
                        await fetch(`${url}?t=${Date.now()}_${i}_${j}`, {
                            method: 'HEAD',
                            signal: controller.signal,
                            cache: 'no-store'
                        });
                        clearTimeout(timeoutId);
                        resolve(true); // Success
                    } catch (e) {
                        clearTimeout(timeoutId);
                        resolve(false); // Failed/Timeout
                    }
                });
                promises.push(p);
            }

            const results = await Promise.all(promises);
            lost += results.filter(r => !r).length;

            // Small delay between batches
            await new Promise(r => setTimeout(r, 100));
        }

        const lossPercentage = (lost / totalPings) * 100;
        setPacketLoss(lossPercentage);
        setIsChecking(false);
    }, [isChecking]);

    return { packetLoss, isChecking, checkPacketLoss };
};
