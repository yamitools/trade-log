import { useState } from 'react';
import { supabase } from '../supabaseClient';
import { useNavigate } from 'react-router-dom';

export default function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.auth.signUp({ email, password });
    if (!error) navigate('/dashboard');
  };

  return (
    <div className="flex justify-center items-center min-h-screen">
      <div className="w-full max-w-md p-8 border border-gray-800 bg-gray-900 rounded-lg">
        <h2 className="text-2xl font-bold mb-6">Sign Up</h2>
        <form onSubmit={handleSignup} className="space-y-4">
          <input type="email" placeholder="Email" className="w-full p-2 bg-black border border-gray-700 rounded" onChange={(e) => setEmail(e.target.value)} />
          <input type="password" placeholder="Password" className="w-full p-2 bg-black border border-gray-700 rounded" onChange={(e) => setPassword(e.target.value)} />
          <button type="submit" className="w-full p-2 bg-profit rounded font-bold">Sign Up</button>
        </form>
      </div>
    </div>
  );
}
