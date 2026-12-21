import { useEffect, useState } from 'react';

export function useCountdown(expiresAt: string | null): number {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        if (!expiresAt)
            return;
        const sync = setTimeout(() => setNow(Date.now()), 0);
        const timer = setInterval(() => setNow(Date.now()), 1000);
        const resync = () => setNow(Date.now());
        document.addEventListener('visibilitychange', resync);
        return () => {
            document.removeEventListener('visibilitychange', resync);
            clearTimeout(sync);
            clearInterval(timer);
        };
    }, [expiresAt]);

    if (!expiresAt)
        return 0;
    return Math.max(0, Math.ceil((new Date(expiresAt).getTime() - now) / 1000));
}
