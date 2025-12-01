import { useState, useEffect } from 'react';

export const useServiceLatency = () => {
    const [services, setServices] = useState([
        { name: 'Google', url: 'https://www.google.com', latency: null, status: 'pending' },
        { name: 'Cloudflare', url: 'https://1.1.1.1', latency: null, status: 'pending' },
        { name: 'Discord', url: 'https://discord.com', latency: null, status: 'pending' },
        { name: 'Telegram', url: 'https://telegram.org', latency: null, status: 'pending' },
        { name: 'YouTube', url: 'https://www.youtube.com', latency: null, status: 'pending' },
        { name: 'Twitch', url: 'https://www.twitch.tv', latency: null, status: 'pending' },
        { name: 'Steam', url: 'https://store.steampowered.com', latency: null, status: 'pending' },
        { name: 'GitHub', url: 'https://github.com', latency: null, status: 'pending' },
        { name: 'Netflix', url: 'https://www.netflix.com', latency: null, status: 'pending' },
        { name: 'Instagram', url: 'https://www.instagram.com', latency: null, status: 'pending' },
        { name: 'Reddit', url: 'https://www.reddit.com', latency: null, status: 'pending' },
        { name: 'Wikipedia', url: 'https://www.wikipedia.org', latency: null, status: 'pending' },
    ]);

    const checkServices = async () => {
        const newServices = [...services];

        for (let i = 0; i < newServices.length; i++) {
            const service = newServices[i];
            const start = performance.now();
            try {
                // mode: 'no-cors' allows us to measure time even if we can't read the response
                await fetch(service.url, { mode: 'no-cors', cache: 'no-store', method: 'HEAD' });
                const end = performance.now();
                service.latency = Math.round(end - start);
                service.status = 'ok';
            } catch (e) {
                service.latency = null;
                service.status = 'error';
            }
        }
        setServices([...newServices]);
    };

    useEffect(() => {
        checkServices();
        const interval = setInterval(checkServices, 10000); // Check every 10s
        return () => clearInterval(interval);
    }, []);

    return { services, checkServices };
};
