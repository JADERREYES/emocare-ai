import React, { useState, useRef } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle, Loader2, Database } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function KnowledgeUploader() {
    const [isDragging, setIsDragging] = useState(false);
    const [files, setFiles] = useState<File[]>([]);
    const [uploading, setUploading] = useState(false);
    const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setIsDragging(true);
        } else if (e.type === 'dragleave') {
            setIsDragging(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            addFiles(e.dataTransfer.files);
        }
    };

    const addFiles = (fileList: FileList) => {
        const newFiles = Array.from(fileList).filter(file =>
            file.type === 'application/pdf' ||
            file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        );
        setFiles(prev => [...prev, ...newFiles]);
        setUploadStatus('idle');
    };

    const handleUpload = async () => {
        if (files.length === 0) return;
        setUploading(true);

        // Simulación de subida al backend
        // Aquí conectarías con tu endpoint real: POST /content/upload
        const formData = new FormData();
        files.forEach(file => formData.append('files', file));

        try {
            // Simular delay de red
            await new Promise(resolve => setTimeout(resolve, 2000));
            // const res = await fetch('http://localhost:3000/content/upload', { method: 'POST', body: formData });

            setUploadStatus('success');
            setFiles([]); // Limpiar tras éxito
        } catch (error) {
            console.error(error);
            setUploadStatus('error');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-purple-500/20 rounded-lg">
                    <Database className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-white">Alimentar IA</h3>
                    <p className="text-sm text-slate-400">Sube documentos (PDF, DOCX) para entrenar el modelo.</p>
                </div>
            </div>

            <div
                className={`relative border-2 border-dashed rounded-xl p-8 transition-all text-center cursor-pointer
          ${isDragging ? 'border-cyan-500 bg-cyan-500/10' : 'border-slate-700 hover:border-slate-600 bg-slate-950/50'}
        `}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    multiple
                    accept=".pdf,.docx"
                    onChange={(e) => e.target.files && addFiles(e.target.files)}
                />

                <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center">
                        <Upload className="w-8 h-8 text-slate-400" />
                    </div>
                    <div>
                        <p className="text-slate-200 font-medium">Haz clic o arrastra archivos aquí</p>
                        <p className="text-xs text-slate-500 mt-1">Soporta PDF y Word (Max 10MB)</p>
                    </div>
                </div>
            </div>

            {/* Lista de archivos */}
            <AnimatePresence>
                {files.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mt-4 space-y-2"
                    >
                        {files.map((file, idx) => (
                            <div key={idx} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                                <div className="flex items-center gap-3">
                                    <FileText className="w-4 h-4 text-cyan-400" />
                                    <span className="text-sm text-slate-300 truncate max-w-[200px]">{file.name}</span>
                                </div>
                                <span className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                            </div>
                        ))}

                        <button
                            onClick={(e) => { e.stopPropagation(); handleUpload(); }}
                            disabled={uploading}
                            className="w-full mt-4 bg-cyan-600 hover:bg-cyan-500 text-white font-medium py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
                        >
                            {uploading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" /> Procesando conocimientos...
                                </>
                            ) : (
                                <>
                                    <Upload className="w-5 h-5" /> Ingestar Datos
                                </>
                            )}
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Mensajes de estado */}
            {uploadStatus === 'success' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 p-3 bg-green-500/20 border border-green-500/30 rounded-lg flex items-center gap-2 text-green-300 text-sm">
                    <CheckCircle className="w-4 h-4" /> Conocimiento agregado al núcleo exitosamente.
                </motion.div>
            )}
        </div>
    );
}