import { useSyncExternalStore } from 'react';

const media =
    typeof window === 'undefined'
        ? undefined
        : window.matchMedia('(width < 1280px)');

function subscribe(callback: () => void) {
    media?.addEventListener('change', callback);
    return () => media?.removeEventListener('change', callback);
}

export function useCompactCommunity(): boolean {
    return useSyncExternalStore(
        subscribe,
        () => media?.matches ?? false,
        () => false,
    );
}
