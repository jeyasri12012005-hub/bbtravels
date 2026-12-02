import React from 'react';
import { AlertCircle, CheckCircle2, X, Loader2 } from 'lucide-react';

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const normalized = status.toLowerCase();
  let classes = 'bg-zinc-800 text-zinc-300 border-zinc-700';

  if (
    normalized === 'active' ||
    normalized === 'confirmed' ||
    normalized === 'paid' ||
    normalized === 'resolved' ||
    normalized === 'completed'
  ) {
    classes = 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60';
  } else if (
    normalized === 'pending' ||
    normalized === 'scheduled' ||
    normalized === 'new' ||
    normalized === 'partial' ||
    normalized === 'maintenance'
  ) {
    classes = 'bg-amber-950/70 text-amber-300 border-amber-700/60';
  } else if (normalized === 'contacted' || normalized === 'departed') {
    classes = 'bg-sky-950/70 text-sky-300 border-sky-700/60';
  } else if (
    normalized === 'cancelled' ||
    normalized === 'inactive' ||
    normalized === 'refunded' ||
    normalized === 'archived'
  ) {
    classes = 'bg-red-950/70 text-red-300 border-red-700/60';
  }

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border whitespace-nowrap ${classes}`}
    >
      {status}
    </span>
  );
};

export const AlertBanner: React.FC<{
  type: 'error' | 'success';
  message: string;
  onDismiss?: () => void;
}> = ({ type, message, onDismiss }) => {
  const isError = type === 'error';
  return (
    <div
      className={`rounded-lg border px-4 py-3 text-xs flex items-center justify-between gap-3 ${
        isError
          ? 'bg-red-950/60 border-red-700/60 text-red-200'
          : 'bg-emerald-950/60 border-emerald-700/60 text-emerald-200'
      }`}
    >
      <div className="flex items-center gap-2.5">
        {isError ? (
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
        )}
        <span>{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-current opacity-70 hover:opacity-100 cursor-pointer p-0.5"
          aria-label="Dismiss alert"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};

export const EmptyState: React.FC<{
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon: Icon, title, description, action }) => (
  <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 py-12 px-6 text-center">
    <div className="w-11 h-11 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center mx-auto mb-3 text-zinc-400">
      <Icon className="w-5 h-5" />
    </div>
    <h3 className="text-sm font-semibold text-zinc-100">{title}</h3>
    <p className="text-xs text-zinc-400 mt-1 max-w-md mx-auto">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const LoadingPanel: React.FC<{ label?: string }> = ({ label = 'Loading records...' }) => (
  <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 py-14 px-6 flex flex-col items-center justify-center gap-2.5 text-zinc-400 text-xs">
    <Loader2 className="w-5 h-5 animate-spin text-[#D4AF37]" />
    <span>{label}</span>
  </div>
);

export const AdminModal: React.FC<{
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
}> = ({ open, title, subtitle, onClose, children, maxWidthClass = 'max-w-xl' }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto">
      <div
        className={`w-full ${maxWidthClass} rounded-xl bg-zinc-900 border border-zinc-700 shadow-2xl overflow-hidden my-8`}
      >
        <div className="px-5 py-4 border-b border-zinc-800 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-zinc-100">{title}</h2>
            {subtitle && <p className="text-xs text-zinc-400 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 max-h-[80vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};
