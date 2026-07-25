import { cn } from '@/lib/utils';

const badgeVariants = {
  default: 'bg-gray-800 text-gray-200',
  long: 'bg-profit/15 text-profit',
  short: 'bg-loss/15 text-loss',
} as const;

type BadgeVariant = keyof typeof badgeVariants;

function Badge({
  className,
  variant = 'default',
  ...props
}: React.ComponentProps<'span'> & { variant?: BadgeVariant }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap',
        badgeVariants[variant],
        className,
      )}
      {...props}
    />
  );
}

export { Badge };
