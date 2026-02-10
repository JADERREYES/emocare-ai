'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useCore } from '../context/CoreContext';

export default function RightPanel() {
    const { status, alerts } = useCore();

    return (
        <aside>
            <h3>Protocolos</h3>

            <AnimatePresence>
                {status === 'intervention' && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.6 }}
                        style={{
                            padding: 16,
                            borderRadius: 12,
                            background: 'rgba(255,0,80,0.15)',
                            boxShadow: '0 0 20px rgba(255,0,80,0.5)',
                        }}
                    >
                        ⚠ Protocolo de contención activo
                        <br />
                        Alertas: {alerts}
                    </motion.div>
                )}
            </AnimatePresence>
        </aside>
    );
}
