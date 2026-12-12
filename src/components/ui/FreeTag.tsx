import { cn } from '../../lib/utils';

/** Small green "Free" tag for services that cost nothing. */
export default function FreeTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 align-middle text-[11px] font-bold uppercase leading-none tracking-wide text-emerald-700 ring-1 ring-inset ring-emerald-200',
        className
      )}
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 rounded-full bg-emerald-500"
      />
      Free
    </span>
  );
}
