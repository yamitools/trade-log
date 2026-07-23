import { useState } from 'react';
import { supabase } from '../supabaseClient';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (!error) navigate('/dashboard');
  };

  const handleMagicLink = async () => {
    await supabase.auth.signInWithOtp({ email });
    alert('Check your email for the magic link!');
  };

  return (
    <div className="flex justify-center items-center min-h-screen">
      <div className="w-full max-w-md p-8 border border-gray-800 bg-gray-900 rounded-lg">
        <h2 className="text-2xl font-bold mb-6">Login</h2>
        <form onSubmit={handleLogin} className="space-y-4">
          <input type="email" placeholder="Email" className="w-full p-2 bg-black border border-gray-700 rounded" onChange={(e) => setEmail(e.target.value)} />
          <input type="password" placeholder="Password" className="w-full p-2 bg-black border border-gray-700 rounded" onChange={(e) => setPassword(e.target.value)} />
          <button type="submit" className="w-full p-2 bg-profit rounded font-bold">Sign In</button>
        </form>
        <button onClick={handleMagicLink} className="w-full mt-4 p-2 border border-gray-700 rounded">Send Magic Link</button>
      </div>
    </div>
  );
}
