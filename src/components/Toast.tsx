'use client';

import { useEffect } from 'react';

interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info';
  onClose: () => void;
  duration?: number;
}

export default function Toast({ message, type = 'info', onClose, duration = 3000 }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const bgColor = {
    success: 'bg-success text-white',
    error: 'bg-danger text-white',
    info: 'bg-foreground text-background',
  }[type];

  return (
    <div className="fixed bottom-6 right-6 z-50 toast-enter">
      <div className={`${bgColor} px-5 py-3 rounded-xl shadow-lg text-sm font-medium flex items-center gap-3`}>
        {message}
        <button onClick={onClose} className="opacity-70 hover:opacity-100">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
