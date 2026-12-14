import { useState, useEffect } from "react";

export function useMobile() {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };

        // Check initial
        checkMobile();

        // Listen to resize
        window.addEventListener("resize", checkMobile);

        return () => window.removeEventListener("resize", checkMobile);
    }, []);

    return isMobile;
}

export function useLowEndDevice(): boolean {
    const [isLowEnd, setIsLowEnd] = useState(false);

    useEffect(() => {
        const check = () => {
            if (window.innerWidth >= 768) {
                setIsLowEnd(false);
                return;
            }
            const cores = navigator.hardwareConcurrency ?? 8;
            const mem =
                (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
            const reduced = window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;
            setIsLowEnd(cores <= 4 || mem <= 4 || reduced);
        };

        check();
        window.addEventListener("resize", check);
        return () => window.removeEventListener("resize", check);
    }, []);

    return isLowEnd;
}
