import { useState, useEffect } from 'react';

export const useISP = () => {
    const [isp, setIsp] = useState('Checking...');
    const [ip, setIp] = useState('Checking...');
    const [location, setLocation] = useState('');

    useEffect(() => {
        const fetchISP = async () => {
            try {
                // Try ipapi.co first (often more accurate for location)
                const response = await fetch('https://ipapi.co/json/');
                if (response.ok) {
                    const data = await response.json();
                    setIsp(data.org || data.isp || 'Unknown Provider');
                    setIp(data.ip || 'Unknown IP');
                    setLocation(`${data.city}, ${data.country_name}`);
                    return;
                }
                throw new Error("ipapi.co failed");
            } catch (err) {
                console.warn("Primary ISP fetch failed, trying backup...", err);
                try {
                    // Fallback to ipwho.is
                    const response = await fetch('https://ipwho.is/');
                    const data = await response.json();

                    if (data.success) {
                        setIsp(data.connection?.isp || data.connection?.org || 'Unknown Provider');
                        setIp(data.ip || 'Unknown IP');
                        setLocation(`${data.city}, ${data.country}`);
                    } else {
                        setIsp('Unknown (Error)');
                    }
                } catch (error) {
                    console.error("All ISP fetches failed", error);
                    setIsp('Unknown (Fetch Failed)');
                }
            }
        };

        fetchISP();
    }, []);

    return { isp, ip, location };
};
