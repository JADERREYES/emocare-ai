'use client';

interface CrisisModalProps {
    alert: any;
    onClose: () => void;
}

export default function CrisisModal({ alert, onClose }: CrisisModalProps) {
    if (!alert) return null;

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
            <div className="bg-red-900/90 border-2 border-red-600 rounded-xl p-6 max-w-md w-full">
                <h2 className="text-2xl font-bold text-red-300 mb-4">🚨 CRISIS ALERT</h2>
                <div className="space-y-3">
                    <p><strong>User:</strong> {alert.userId}</p>
                    <p><strong>Message:</strong> {alert.message}</p>
                    <p><strong>Emotion:</strong> {alert.emotion}</p>
                    <p><strong>Time:</strong> {new Date(alert.timestamp).toLocaleTimeString()}</p>
                </div>
                <div className="mt-6 flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 py-2 bg-gray-800 rounded"
                    >
                        ACKNOWLEDGE
                    </button>
                    <button className="flex-1 py-2 bg-red-700 rounded">
                        INTERVENE
                    </button>
                </div>
            </div>
        </div>
    );
}