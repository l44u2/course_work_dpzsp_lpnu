import { useCallback, useEffect, useRef, useState } from 'react';
import { errorMessage } from './http.ts';

interface LoadState<T> {
    data: T | null;
    error: string;
    loading: boolean;
    loadedAt: number;
    key: string | number;
}

export function useLoad<T>(load: () => Promise<T>, key: string | number = '') {
    const [state, setState] = useState<LoadState<T>>({
        data: null,
        error: '',
        loading: true,
        loadedAt: 0,
        key,
    });
    const loadRef = useRef(load);
    const requestId = useRef(0);

    useEffect(() => {
        loadRef.current = load;
    });

    const reload = useCallback(async (): Promise<T | null> => {
        const current = ++requestId.current;
        setState(prev => ({ ...prev, loading: true }));
        try {
            const result = await loadRef.current();
            if (current === requestId.current)
                setState({ data: result, error: '', loading: false, loadedAt: Date.now(), key });
            return result;
        } catch (error) {
            if (current === requestId.current)
                setState(prev => ({
                    data: prev.key === key ? prev.data : null,
                    error: errorMessage(error),
                    loading: false,
                    loadedAt: Date.now(),
                    key,
                }));
            return null;
        }
    }, [key]);

    useEffect(() => {
        let cancelled = false;
        const current = ++requestId.current;
        loadRef.current().then(
            result => {
                if (!cancelled && current === requestId.current)
                    setState({ data: result, error: '', loading: false, loadedAt: Date.now(), key });
            },
            error => {
                if (!cancelled && current === requestId.current)
                    setState(prev => ({
                        data: prev.key === key ? prev.data : null,
                        error: errorMessage(error),
                        loading: false,
                        loadedAt: Date.now(),
                        key,
                    }));
            },
        );
        return () => {
            cancelled = true;
        };
    }, [key]);

    const setData = useCallback((data: T | null) => {
        setState(prev => ({ ...prev, data, loadedAt: Date.now() }));
    }, []);

    const stale = state.key !== key;
    return {
        data: stale ? null : state.data,
        error: stale ? '' : state.error,
        loading: stale || state.loading,
        loadedAt: state.loadedAt,
        setData,
        reload,
    };
}
