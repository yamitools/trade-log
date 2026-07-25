import type { ColumnDef } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { CheckIcon, CrossIcon } from '@/components/ui/icons';

export interface TradeRow {
  id: string;
  asset: string;
  direction: 'long' | 'short';
  entry_price: number;
  exit_price: number | null;
  pnl: number | null;
  entry_at: string;
  followed_plan: boolean;
  setup_id: string | null;
  setups: { name: string } | null;
}

const priceFormatter = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatPrice(value: number | null) {
  return value === null ? '—' : priceFormatter.format(value);
}

export const columns: ColumnDef<TradeRow>[] = [
  {
    accessorKey: 'asset',
    header: 'Asset',
    cell: ({ row }) => <span className="font-medium">{row.original.asset}</span>,
  },
  {
    accessorKey: 'direction',
    header: 'Direction',
    cell: ({ row }) => {
      const { direction } = row.original;
      return <Badge variant={direction}>{direction === 'long' ? 'Long' : 'Short'}</Badge>;
    },
  },
  {
    accessorKey: 'entry_price',
    header: 'Entry Price',
    cell: ({ row }) => formatPrice(row.original.entry_price),
  },
  {
    accessorKey: 'exit_price',
    header: 'Exit Price',
    cell: ({ row }) => formatPrice(row.original.exit_price),
  },
  {
    accessorKey: 'pnl',
    header: 'P&L',
    cell: ({ row }) => {
      const { pnl } = row.original;
      if (pnl === null) return <span className="text-gray-500">—</span>;
      return (
        <span className={pnl >= 0 ? 'font-medium text-profit' : 'font-medium text-loss'}>
          {pnl >= 0 ? '+' : '−'}
          {priceFormatter.format(Math.abs(pnl))}
        </span>
      );
    },
  },
  {
    id: 'setup',
    accessorFn: (row) => row.setups?.name ?? '',
    header: 'Setup',
    cell: ({ row }) => {
      const name = row.original.setups?.name;
      return name ? <Badge>{name}</Badge> : <span className="text-gray-500">—</span>;
    },
  },
  {
    accessorKey: 'entry_at',
    header: 'Entry Date',
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-gray-300">
        {new Date(row.original.entry_at).toLocaleDateString()}
      </span>
    ),
  },
  {
    accessorKey: 'followed_plan',
    header: 'Followed Plan',
    cell: ({ row }) => (
      <span title={row.original.followed_plan ? 'Followed plan' : 'Did not follow plan'}>
        {row.original.followed_plan ? (
          <CheckIcon className="text-profit" />
        ) : (
          <CrossIcon className="text-loss" />
        )}
      </span>
    ),
  },
];
