import { cx } from '../../lib/api';

export function Badge({ children, color, className = '' }) {
  const style = color ? { backgroundColor: `${color}18`, color, borderColor: `${color}35` } : undefined;
  return <span style={style} className={cx('inline-flex items-center rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800', className)}>{children}</span>;
}
