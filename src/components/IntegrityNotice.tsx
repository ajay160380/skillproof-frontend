import { ShieldAlert } from 'lucide-react';

export function IntegrityNotice() {
  return (
    <div className="mb-4 p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3">
      <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 mt-0.5">
        <ShieldAlert className="w-4 h-4" />
      </div>
      <div>
        <h3 className="font-mono text-[10px] uppercase tracking-wider text-rose-700 font-bold mb-1">
          Fairness & Integrity Policy
        </h3>
        <p className="font-sans text-xs text-rose-900/85 leading-relaxed">
          Camera, screen share, and fullscreen monitoring are active. Any cheating attempt will result in{' '}
          <strong>permanent account suspension</strong>.
        </p>
      </div>
    </div>
  );
}
