import { cn } from '../../lib/utils';

interface StatTileProps {
  label: string;
  value: string;
  note?: string;
  hero?: boolean;
  className?: string;
}

export default function StatTile({
  label,
  value,
  note,
  hero,
  className,
}: StatTileProps) {
  return (
    <div
      className={cn(
        'rounded-lg border border-gray-200 bg-white p-4 sm:p-5',
        className
      )}
    >
      <div className="text-sm text-gray-600">{label}</div>
      <div
        className={cn(
          'mt-1 font-heading font-bold tracking-tight text-gray-900',
          hero ? 'text-4xl sm:text-5xl' : 'text-2xl sm:text-3xl'
        )}
      >
        {value}
      </div>
      {note && <div className="mt-1 text-sm text-gray-500">{note}</div>}
    </div>
  );
}
