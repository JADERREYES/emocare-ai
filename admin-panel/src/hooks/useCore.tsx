'use client';
import { useState } from 'react';
export type CoreStatus = 'stable' | 'attention' | 'intervention';

export function useCore() {
    const [status, setStatus] = useState<CoreStatus>('stable');
    function forceState(s: CoreStatus) {
        // emit socket or call API
        setStatus(s);
    }
    return { status, forceState };
}
