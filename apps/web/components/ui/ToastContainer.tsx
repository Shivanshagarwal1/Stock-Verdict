'use client';
import { useToastStore } from '../../stores/toast-store';

export default function ToastContainer() {
  const { toasts, removeToast } = useToastStore();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3">
      {toasts.map((t) => (
        <div
          key={t.id}
          onClick={() => removeToast(t.id)}
          className={`px-5 py-3 rounded-xl shadow-lg text-sm font-medium animate-slide-up cursor-pointer max-w-sm ${
            t.type === 'success' ? 'bg-green-600 text-white' :
            t.type === 'error' ? 'bg-red-600 text-white' :
            'bg-brand-600 text-white'
          }`}
        >
          {t.type === 'success' && '✓ '}{t.type === 'error' && '✕ '}{t.message}
        </div>
      ))}
    </div>
  );
}
