import { useState, useEffect } from 'react';

export const useSystemInfo = () => {
    const [os, setOs] = useState('Unknown');
    const [browser, setBrowser] = useState('Unknown');
    const [device, setDevice] = useState('Unknown');

    useEffect(() => {
        // Simple User Agent parsing
        const ua = navigator.userAgent;

        // OS Detection
        let osName = "Unknown OS";
        if (ua.indexOf("Win") !== -1) osName = "Windows";
        if (ua.indexOf("Mac") !== -1) osName = "macOS";
        if (ua.indexOf("Linux") !== -1) osName = "Linux";
        if (ua.indexOf("Android") !== -1) osName = "Android";
        if (ua.indexOf("like Mac") !== -1) osName = "iOS";

        // Try to get Windows version
        if (osName === "Windows") {
            if (ua.indexOf("Windows NT 10.0") !== -1) osName = "Windows 10/11";
            if (ua.indexOf("Windows NT 6.3") !== -1) osName = "Windows 8.1";
        }

        // Browser Detection
        let browserName = "Unknown Browser";
        if (ua.indexOf("Firefox") !== -1) browserName = "Mozilla Firefox";
        else if (ua.indexOf("SamsungBrowser") !== -1) browserName = "Samsung Internet";
        else if (ua.indexOf("Opera") !== -1 || ua.indexOf("OPR") !== -1) browserName = "Opera";
        else if (ua.indexOf("Trident") !== -1) browserName = "Internet Explorer";
        else if (ua.indexOf("Edge") !== -1) browserName = "Microsoft Edge";
        else if (ua.indexOf("Chrome") !== -1) browserName = "Google Chrome";
        else if (ua.indexOf("Safari") !== -1) browserName = "Safari";

        // Modern Client Hints (for accurate version)
        if (navigator.userAgentData) {
            navigator.userAgentData.getHighEntropyValues(['fullVersionList'])
                .then(uaData => {
                    const brand = uaData.fullVersionList.find(b => b.brand === 'Google Chrome' || b.brand === 'Microsoft Edge' || b.brand === 'Chromium');
                    if (brand) {
                        setBrowser(`${brand.brand} ${brand.version}`);
                    } else {
                        // Fallback if Client Hints don't provide a known brand
                        const getVersion = (regex) => {
                            const match = ua.match(regex);
                            return match ? match[1] : "";
                        };

                        let version = "";
                        if (browserName === "Google Chrome") version = getVersion(/Chrome\/([0-9.]+)/);
                        if (browserName === "Mozilla Firefox") version = getVersion(/Firefox\/([0-9.]+)/);
                        if (browserName === "Microsoft Edge") version = getVersion(/Edg\/([0-9.]+)/);

                        setBrowser(`${browserName} ${version}`);
                    }
                })
                .catch(() => {
                    // Fallback if getHighEntropyValues fails
                    const getVersion = (regex) => {
                        const match = ua.match(regex);
                        return match ? match[1] : "";
                    };

                    let version = "";
                    if (browserName === "Google Chrome") version = getVersion(/Chrome\/([0-9.]+)/);
                    if (browserName === "Mozilla Firefox") version = getVersion(/Firefox\/([0-9.]+)/);
                    if (browserName === "Microsoft Edge") version = getVersion(/Edg\/([0-9.]+)/);

                    setBrowser(`${browserName} ${version}`);
                });
        } else {
            // Fallback to Regex
            const getVersion = (regex) => {
                const match = ua.match(regex);
                return match ? match[1] : "";
            };

            let version = "";
            if (browserName === "Google Chrome") version = getVersion(/Chrome\/([0-9.]+)/);
            if (browserName === "Mozilla Firefox") version = getVersion(/Firefox\/([0-9.]+)/);
            if (browserName === "Microsoft Edge") version = getVersion(/Edg\/([0-9.]+)/);

            setBrowser(`${browserName} ${version}`);
        }

        setOs(osName);
        setDevice(navigator.platform);

    }, []);

    return { os, browser, device };
};
