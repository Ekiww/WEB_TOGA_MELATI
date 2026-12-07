import { cx } from '../../lib/api';
import { Slot } from '@radix-ui/react-slot';

const variants = {
  primary: 'bg-emerald-800 text-white hover:bg-emerald-900 shadow-sm',
  secondary: 'bg-white text-slate-800 ring-1 ring-slate-200 hover:bg-slate-50',
  ghost: 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-900',
  danger: 'bg-rose-50 text-rose-700 hover:bg-rose-100',
};

export function Button({ variant = 'primary', size = 'md', className = '', asChild = false, ...props }) {
  const sizes = { sm: 'px-3 py-2 text-xs', md: 'px-4 py-2.5 text-sm', lg: 'px-5 py-3 text-sm' };
  const Component = asChild ? Slot : 'button';
  return (
    <Component
      className={cx('inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition disabled:pointer-events-none disabled:opacity-50', variants[variant], sizes[size], className)}
      {...props}
    />
  );
}
