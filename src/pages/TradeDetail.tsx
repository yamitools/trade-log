import { Link, useParams } from 'react-router-dom';

export default function TradeDetail() {
  const { id } = useParams();

  return (
    <div>
      <Link to="/trades" className="text-sm text-gray-400 hover:text-white">
        ← Back to trades
      </Link>
      <h2 className="mt-2 text-2xl font-bold">Trade</h2>
      <p className="text-gray-400">Content placeholder for trade {id}.</p>
    </div>
  );
}
