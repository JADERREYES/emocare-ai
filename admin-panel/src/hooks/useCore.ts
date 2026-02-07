import { useState, useCallback } from 'react';

export type CoreStatus = 'stable' | 'attention' | 'intervention';

export const useCore = () => {
    const [status, setStatus] = useState<CoreStatus>('stable');

    const forceState = useCallback((newState: CoreStatus) => {
        setStatus(newState);
        // Aquí podrías emitir un evento vía Socket.io al backend
    }, []);

    return { status, forceState };
};