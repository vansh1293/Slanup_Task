import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

export type ToastKind = 'info' | 'success' | 'error' | 'warning';
export type Toast = { id: string; kind: ToastKind; title?: string; message: string };

type ToastContextShape = {
    toast: (t: Omit<Toast, 'id'>) => void;
    success: (message: string, title?: string) => void;
    error: (message: string, title?: string) => void;
    info: (message: string, title?: string) => void;
    warning: (message: string, title?: string) => void;
};

const ToastContext = createContext<ToastContextShape | null>(null);

export const useToast = () => {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error('useToast must be used within a ToastProvider');
    return ctx;
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const push = useCallback((t: Omit<Toast, 'id'>) => {
        const id = String(Date.now()) + Math.random().toString(36).slice(2, 8);
        const toast: Toast = { id, ...t };
        setToasts((s) => [toast, ...s]);
        // auto remove after 5s
        setTimeout(() => {
            setToasts((s) => s.filter((x) => x.id !== id));
        }, 5000);
    }, []);

    const success = useCallback((message: string, title?: string) => push({ kind: 'success', message, title }), [push]);
    const error = useCallback((message: string, title?: string) => push({ kind: 'error', message, title }), [push]);
    const info = useCallback((message: string, title?: string) => push({ kind: 'info', message, title }), [push]);
    const warning = useCallback((message: string, title?: string) => push({ kind: 'warning', message, title }), [push]);

    const value = useMemo(() => ({ toast: push, success, error, info, warning }), [push, success, error, info, warning]);

    return (
        <ToastContext.Provider value={value}>
            {children}
            <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {toasts.map((t) => (
                    <div key={t.id} style={{ minWidth: 240, background: '#111', color: 'white', padding: 12, borderRadius: 8, boxShadow: '0 8px 24px rgba(0,0,0,0.4)', borderLeft: `4px solid ${borderForKind(t.kind)}` }}>
                        {t.title && <div style={{ fontWeight: 700, marginBottom: 6 }}>{t.title}</div>}
                        <div style={{ fontSize: 13 }}>{t.message}</div>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
};

function borderForKind(k: ToastKind) {
    switch (k) {
        case 'success':
            return '#48bb78';
        case 'error':
            return '#f87171';
        case 'warning':
            return '#f59e0b';
        default:
            return '#60a5fa';
    }
}
