// src/components/Toast.jsx
import { useEffect } from 'react';

const VARIANTS = {
    success: {
        icon: <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 11.917 9.724 16.5 19 7.5" /></svg>,
        iconClass: 'text-green-600 bg-green-100',
    },
    danger: {
        icon: <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18 17.94 6M18 18 6.06 6" /></svg>,
        iconClass: 'text-red-600 bg-red-100',
    },
    warning: {
        icon: <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 13V8m0 8h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>,
        iconClass: 'text-amber-500 bg-amber-100',
    },
    info: {
        icon: <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 13V8m0 8h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>,
        iconClass: 'text-blue-600 bg-blue-100',
    },
};

const CloseIcon = () => (
    <svg className="w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18 17.94 6M18 18 6.06 6" />
    </svg>
);

const ToastItem = ({ tipo = 'info', msg, onClose }) => {
    useEffect(() => {
        const t = setTimeout(onClose, 4000);
        return () => clearTimeout(t);
    }, [onClose]);

    const v = VARIANTS[tipo] || VARIANTS.info;

    return (
        <div
            role="alert"
            className="flex items-center w-full max-w-sm p-4 text-gray-600 bg-white rounded-lg shadow-md border border-gray-200"
            style={{ animation: 'toast-in 0.2s ease-out' }}
        >
            <div className={`inline-flex items-center justify-center shrink-0 w-7 h-7 rounded ${v.iconClass}`}>
                {v.icon}
            </div>
            <div className="ms-3 text-sm font-normal text-gray-700 flex-1">{msg}</div>
            <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar"
                className="ms-auto flex items-center justify-center w-8 h-8 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors focus:outline-none"
            >
                <CloseIcon />
            </button>
        </div>
    );
};

/**
 * ToastContainer — ponlo dentro de EncargoDetalle (no en un portal)
 * top-[72px] = debajo del header; ajusta según tu header real
 */
const ToastContainer = ({ toasts = [], onClose }) => {
    if (!toasts.length) return null;
    return (
        <>
            <style>{`
                @keyframes toast-in {
                    from { opacity: 0; transform: translateX(1rem); }
                    to   { opacity: 1; transform: translateX(0); }
                }
            `}</style>
            <div className="fixed top-[130px] right-4 z-[100] flex flex-col gap-2 pointer-events-none">
                {toasts.map(t => (
                    <div key={t.id} className="pointer-events-auto">
                        <ToastItem tipo={t.tipo} msg={t.msg} onClose={() => onClose(t.id)} />
                    </div>
                ))}
            </div>
        </>
    );
};

export default ToastContainer;