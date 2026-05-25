import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import Auth from './pages/Auth';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Events from './components/Events';

export default function App() {
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setInitializing(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (initializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-400 animate-pulse font-medium">Carregando gerenciador...</div>
      </div>
    );
  }

  if (!user) {
    return <Auth onAuthSuccess={(user) => setUser(user)} />;
  }

  return (
    <Layout currentPage={currentPage} setCurrentPage={setCurrentPage} user={user}>
      {currentPage === 'dashboard' && <Dashboard />}
      {currentPage === 'events' && <Events />}
      {currentPage === 'suppliers' && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h2 className="text-xl font-bold text-gray-800 mb-2">🤝 Homologação de Fornecedores</h2>
          <p className="text-gray-500 text-sm">Próxima etapa da nossa construção.</p>
        </div>
      )}
    </Layout>
  );
}