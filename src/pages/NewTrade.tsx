import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';

interface Setup {
  id: string;
  name: string;
}

export default function NewTrade() {
  const navigate = useNavigate();
  const [setups, setSetups] = useState<Setup[]>([]);
  const [loading, setLoading] = useState(true);

  const [asset, setAsset] = useState('');
  const [direction, setDirection] = useState<'long' | 'short'>('long');
  const [entryPrice, setEntryPrice] = useState('');
  const [exitPrice, setExitPrice] = useState('');
  const [size, setSize] = useState('');
  const [entryAt, setEntryAt] = useState('');
  const [exitAt, setExitAt] = useState('');
  const [setupId, setSetupId] = useState<string>('');
  const [followedPlan, setFollowedPlan] = useState(true);
  const [notes, setNotes] = useState('');

  const [pnl, setPnl] = useState<number | null>(null);

  useEffect(() => {
    fetchSetups();
  }, []);

  useEffect(() => {
    calculatePnl();
  }, [entryPrice, exitPrice, size, direction]);

  const fetchSetups = async () => {
    const { data, error } = await supabase
      .from('setups')
      .select('id, name')
      .order('name');
    
    if (error) {
      console.error('Error fetching setups:', error);
    } else {
      setSetups(data || []);
    }
    setLoading(false);
  };

  const calculatePnl = () => {
    const entry = parseFloat(entryPrice);
    const exit = parseFloat(exitPrice);
    const tradeSize = parseFloat(size);

    if (entry && exit && tradeSize) {
      let calculatedPnl: number;
      if (direction === 'long') {
        calculatedPnl = (exit - entry) * tradeSize;
      } else {
        calculatedPnl = (entry - exit) * tradeSize;
      }
      setPnl(calculatedPnl);
    } else {
      setPnl(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from('trades')
      .insert([{
        user_id: user.id,
        asset,
        direction,
        entry_price: parseFloat(entryPrice),
        exit_price: exitPrice ? parseFloat(exitPrice) : null,
        size: parseFloat(size),
        entry_at: new Date(entryAt).toISOString(),
        exit_at: exitAt ? new Date(exitAt).toISOString() : null,
        pnl: pnl,
        setup_id: setupId || null,
        followed_plan: followedPlan,
        notes: notes || null,
      }]);

    if (error) {
      console.error('Error creating trade:', error);
      alert('Failed to create trade');
    } else {
      navigate('/trades');
    }
  };

  if (loading) {
    return <div className="text-gray-400">Loading...</div>;
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">New Trade</h2>
      <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Asset</label>
            <input
              type="text"
              value={asset}
              onChange={(e) => setAsset(e.target.value)}
              className="w-full p-2 bg-black border border-gray-700 rounded"
              required
              placeholder="e.g., BTC/USD"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Direction</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDirection('long')}
                className={`flex-1 p-2 rounded font-bold ${direction === 'long' ? 'bg-profit' : 'bg-gray-800 hover:bg-gray-700'}`}
              >
                Long
              </button>
              <button
                type="button"
                onClick={() => setDirection('short')}
                className={`flex-1 p-2 rounded font-bold ${direction === 'short' ? 'bg-loss' : 'bg-gray-800 hover:bg-gray-700'}`}
              >
                Short
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Entry Price</label>
            <input
              type="number"
              step="any"
              value={entryPrice}
              onChange={(e) => setEntryPrice(e.target.value)}
              className="w-full p-2 bg-black border border-gray-700 rounded"
              required
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Exit Price (optional)</label>
            <input
              type="number"
              step="any"
              value={exitPrice}
              onChange={(e) => setExitPrice(e.target.value)}
              className="w-full p-2 bg-black border border-gray-700 rounded"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Size</label>
            <input
              type="number"
              step="any"
              value={size}
              onChange={(e) => setSize(e.target.value)}
              className="w-full p-2 bg-black border border-gray-700 rounded"
              required
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Entry Date/Time</label>
            <input
              type="datetime-local"
              value={entryAt}
              onChange={(e) => setEntryAt(e.target.value)}
              className="w-full p-2 bg-black border border-gray-700 rounded"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Exit Date/Time (optional)</label>
            <input
              type="datetime-local"
              value={exitAt}
              onChange={(e) => setExitAt(e.target.value)}
              className="w-full p-2 bg-black border border-gray-700 rounded"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Setup (optional)</label>
            <select
              value={setupId}
              onChange={(e) => setSetupId(e.target.value)}
              className="w-full p-2 bg-black border border-gray-700 rounded"
            >
              <option value="">No setup</option>
              {setups.map((setup) => (
                <option key={setup.id} value={setup.id}>
                  {setup.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Followed Plan</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setFollowedPlan(true)}
                className={`flex-1 p-2 rounded font-bold ${followedPlan ? 'bg-profit' : 'bg-gray-800 hover:bg-gray-700'}`}
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setFollowedPlan(false)}
                className={`flex-1 p-2 rounded font-bold ${!followedPlan ? 'bg-loss' : 'bg-gray-800 hover:bg-gray-700'}`}
              >
                No
              </button>
            </div>
          </div>
        </div>

        {pnl !== null && (
          <div className={`p-4 rounded-lg ${pnl >= 0 ? 'bg-green-900/30 border border-green-800' : 'bg-red-900/30 border border-red-800'}`}>
            <span className="text-sm font-medium">Estimated P&L: </span>
            <span className={`font-bold ${pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {pnl >= 0 ? '+' : ''}{pnl.toFixed(2)}
            </span>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium mb-1">Notes (optional)</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full p-2 bg-black border border-gray-700 rounded"
            rows={4}
            placeholder="Add any notes about this trade..."
          />
        </div>

        <div className="flex gap-2 justify-end">
          <button
            type="button"
            onClick={() => navigate('/trades')}
            className="px-4 py-2 border border-gray-700 rounded hover:bg-gray-900"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-profit rounded font-bold hover:opacity-90"
          >
            Create Trade
          </button>
        </div>
      </form>
    </div>
  );
}
