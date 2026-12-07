'use client';

import { Check } from 'lucide-react';
import { cx } from '../lib/api';

const steps = [
  { number: 1, label: 'Pilih Keluhan' },
  { number: 2, label: 'Preferensi' },
  { number: 3, label: 'Hasil' },
];

export default function SpkStepper({ currentStep }) {
  return (
    <nav aria-label="Langkah rekomendasi" className="mx-auto flex w-full max-w-lg items-center justify-between">
      {steps.map((step, index) => {
        const isCompleted = currentStep > step.number;
        const isActive = currentStep === step.number;
        const isFuture = currentStep < step.number;

        return (
          <div key={step.number} className="flex items-center" style={{ flex: index < steps.length - 1 ? 1 : 'none' }}>
            <div className="flex flex-col items-center gap-2">
              <span
                aria-current={isActive ? 'step' : undefined}
                className={cx(
                  'flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold transition-all duration-300',
                  isCompleted && 'bg-emerald-800 text-white shadow-md shadow-emerald-800/20',
                  isActive && 'bg-emerald-800 text-white ring-4 ring-emerald-800/15 shadow-md shadow-emerald-800/20',
                  isFuture && 'bg-slate-100 text-slate-400 ring-1 ring-slate-200',
                )}
              >
                {isCompleted ? <Check size={18} strokeWidth={3} /> : step.number}
              </span>
              <span
                className={cx(
                  'whitespace-nowrap text-xs font-semibold transition-colors duration-300',
                  (isActive || isCompleted) && 'text-emerald-900',
                  isFuture && 'text-slate-400',
                )}
              >
                {step.label}
              </span>
            </div>

            {index < steps.length - 1 && (
              <div className="relative mx-3 mb-6 h-[3px] flex-1 overflow-hidden rounded-full bg-slate-100 sm:mx-5">
                <div
                  className={cx(
                    'absolute inset-y-0 left-0 rounded-full bg-emerald-800 transition-all duration-500 ease-out',
                    currentStep > step.number + 1 ? 'w-full' : currentStep > step.number ? 'w-full' : 'w-0',
                  )}
                />
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}
