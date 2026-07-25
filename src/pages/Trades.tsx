import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { DataTable } from '@/components/ui/data-table';
import { columns, type TradeRow } from '@/components/trades/columns';
import { Input, Select } from '@/components/ui/input';

interface Setup {
  id: string;
  name: string;
}

type Outcome = 'all' | 'wins' | 'losses';

const TRADE_COLUMNS =
  'id, asset, direction, entry_price, exit_price, pnl, entry_at, followed_plan, setup_id, setups(name)';

export default function Trades() {
  const navigate = useNavigate();
  const [trades, setTrades] = useState<TradeRow[]>([]);
  const [setups, setSetups] = useState<Setup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [assetQuery, setAssetQuery] = useState('');
  const [setupId, setSetupId] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [outcome, setOutcome] = useState<Outcome>('all');

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      const [tradesResult, setupsResult] = await Promise.all([
        supabase
          .from('trades')
          .select(TRADE_COLUMNS)
          .eq('user_id', user.id)
          .order('entry_at', { ascending: false }),
        supabase.from('setups').select('id, name').order('name'),
      ]);

      if (tradesResult.error) {
        setError(tradesResult.error.message);
      } else {
        setTrades((tradesResult.data ?? []) as unknown as TradeRow[]);
      }

      if (setupsResult.data) {
        setSetups(setupsResult.data);
      }

      setLoading(false);
    };

    load();
  }, []);

  const filteredTrades = useMemo(() => {
    const query = assetQuery.trim().toLowerCase();
    const from = fromDate ? new Date(`${fromDate}T00:00:00`).getTime() : null;
    const to = toDate ? new Date(`${toDate}T23:59:59.999`).getTime() : null;

    return trades.filter((trade) => {
      if (query && !trade.asset.toLowerCase().includes(query)) return false;
      if (setupId && trade.setup_id !== setupId) return false;

      const entryAt = new Date(trade.entry_at).getTime();
      if (from !== null && entryAt < from) return false;
      if (to !== null && entryAt > to) return false;

      if (outcome === 'wins' && !(trade.pnl !== null && trade.pnl > 0)) return false;
      if (outcome === 'losses' && !(trade.pnl !== null && trade.pnl < 0)) return false;

      return true;
    });
  }, [trades, assetQuery, setupId, fromDate, toDate, outcome]);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold">Trades</h2>
        <Link
          to="/trades/new"
          className="rounded bg-profit px-4 py-2 font-bold hover:opacity-90"
        >
          New Trade
        </Link>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label className="mb-1 block text-xs text-gray-400">Asset</label>
          <Input
            type="search"
            value={assetQuery}
            onChange={(e) => setAssetQuery(e.target.value)}
            placeholder="Search asset..."
          />
        </div>

        <div>
          <label className="mb-1 block text-xs text-gray-400">Setup</label>
          <Select value={setupId} onChange={(e) => setSetupId(e.target.value)}>
            <option value="">All setups</option>
            {setups.map((setup) => (
              <option key={setup.id} value={setup.id}>
                {setup.name}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label className="mb-1 block text-xs text-gray-400">From</label>
          <Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
        </div>

        <div>
          <label className="mb-1 block text-xs text-gray-400">To</label>
          <Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
        </div>

        <div>
          <label className="mb-1 block text-xs text-gray-400">Result</label>
          <Select value={outcome} onChange={(e) => setOutcome(e.target.value as Outcome)}>
            <option value="all">All</option>
            <option value="wins">Wins</option>
            <option value="losses">Losses</option>
          </Select>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded border border-red-800 bg-red-900/30 p-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-gray-400">Loading...</div>
      ) : (
        <DataTable
          columns={columns}
          data={filteredTrades}
          emptyMessage={trades.length === 0 ? 'No trades yet.' : 'No trades match these filters.'}
          onRowClick={(trade) => navigate(`/trades/${trade.id}`)}
        />
      )}
    </div>
  );
}
