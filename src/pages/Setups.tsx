import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

interface Setup {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  created_at: string;
}

export default function Setups() {
  const [setups, setSetups] = useState<Setup[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSetup, setEditingSetup] = useState<Setup | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState<string | null>(null);

  useEffect(() => {
    fetchSetups();
  }, []);

  const fetchSetups = async () => {
    const { data, error } = await supabase
      .from('setups')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching setups:', error);
    } else {
      setSetups(data || []);
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingSetup) {
      const { error } = await supabase
        .from('setups')
        .update({ name, description })
        .eq('id', editingSetup.id);
      
      if (error) console.error('Error updating setup:', error);
    } else {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('setups')
        .insert([{ user_id: user.id, name, description }]);
      
      if (error) console.error('Error creating setup:', error);
    }
    
    setIsDialogOpen(false);
    setEditingSetup(null);
    setName('');
    setDescription('');
    fetchSetups();
  };

  const handleEdit = (setup: Setup) => {
    setEditingSetup(setup);
    setName(setup.name);
    setDescription(setup.description || '');
    setIsDialogOpen(true);
    setDropdownOpen(null);
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase
      .from('setups')
      .delete()
      .eq('id', id);
    
    if (error) console.error('Error deleting setup:', error);
    setDropdownOpen(null);
    fetchSetups();
  };

  const openNewDialog = () => {
    setEditingSetup(null);
    setName('');
    setDescription('');
    setIsDialogOpen(true);
  };

  if (loading) {
    return <div className="text-gray-400">Loading...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Setups</h2>
        <button
          onClick={openNewDialog}
          className="px-4 py-2 bg-profit rounded font-bold hover:opacity-90"
        >
          New Setup
        </button>
      </div>

      {setups.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-400 text-lg">No setups yet — create your first one</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {setups.map((setup) => (
            <Card
              key={setup.id}
              setup={setup}
              onEdit={() => handleEdit(setup)}
              onDelete={() => handleDelete(setup.id)}
              dropdownOpen={dropdownOpen === setup.id}
              onToggleDropdown={() => setDropdownOpen(dropdownOpen === setup.id ? null : setup.id)}
              onCloseDropdown={() => setDropdownOpen(null)}
            />
          ))}
        </div>
      )}

      {isDialogOpen && (
        <Dialog onClose={() => setIsDialogOpen(false)}>
          <h3 className="text-xl font-bold mb-4">
            {editingSetup ? 'Edit Setup' : 'New Setup'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-2 bg-black border border-gray-700 rounded"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-2 bg-black border border-gray-700 rounded"
                rows={3}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setIsDialogOpen(false)}
                className="px-4 py-2 border border-gray-700 rounded hover:bg-gray-900"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-profit rounded font-bold hover:opacity-90"
              >
                {editingSetup ? 'Update' : 'Create'}
              </button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
}

function Card({ setup, onEdit, onDelete, dropdownOpen, onToggleDropdown, onCloseDropdown }: {
  setup: Setup;
  onEdit: () => void;
  onDelete: () => void;
  dropdownOpen: boolean;
  onToggleDropdown: () => void;
  onCloseDropdown: () => void;
}) {
  return (
    <div className="border border-gray-800 bg-gray-900 rounded-lg p-4 relative">
      <div className="absolute top-2 right-2">
        <div className="relative">
          <button
            onClick={onToggleDropdown}
            className="p-1 hover:bg-gray-800 rounded"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
            </svg>
          </button>
          {dropdownOpen && (
            <>
              <div className="fixed inset-0" onClick={onCloseDropdown} />
              <div className="absolute right-0 mt-1 w-32 bg-gray-800 border border-gray-700 rounded shadow-lg z-10">
                <button
                  onClick={onEdit}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-700"
                >
                  Edit
                </button>
                <button
                  onClick={onDelete}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-700 text-red-400"
                >
                  Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>
      <h3 className="font-semibold text-lg mb-2 pr-8">{setup.name}</h3>
      {setup.description && (
        <p className="text-gray-400 text-sm">{setup.description}</p>
      )}
    </div>
  );
}

function Dialog({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-gray-900 border border-gray-800 rounded-lg p-6 w-full max-w-md mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}
