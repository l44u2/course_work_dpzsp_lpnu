import { useCallback, useRef, useState } from 'react';
import { errorMessage } from './http.ts';

export function useAction() {
    const busy = useRef(false);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');

    const run = useCallback(async (action: () => Promise<void>): Promise<boolean> => {
        if (busy.current)
            return false;
        busy.current = true;
        setPending(true);
        setError('');
        try {
            await action();
            return true;
        } catch (error) {
            setError(errorMessage(error));
            return false;
        } finally {
            busy.current = false;
            setPending(false);
        }
    }, []);

    return { pending, error, setError, run };
}
