import React, { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { Calendar, DollarSign, AlertTriangle, CheckCircle, Building2 } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState({ totalEvents: 0, totalSpent: 0, unpaidCount: 0, completedCount: 0 });
  const [recentEvents, setRecentEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  async function fetchDashboardData() {
    try {
      setLoading(true);
      
      // Busca todos os eventos associados ao usuário logado (Filtrado automaticamente pelo RLS)
      const { data: events, error } = await supabase
        .from('events')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (events) {
        const totalEvents = events.length;
        const totalSpent = events.reduce((sum, e) => sum + (Number(e.actual_value) || 0), 0);
        const unpaidCount = events.filter(e => e.payment_status !== 'Pago').length;
        const completedCount = events.filter(e => e.status === 'Concluído').length;

        setStats({ totalEvents, totalSpent, unpaidCount, completedCount });
        setRecentEvents(events.slice(0, 5)); // Pega os 5 mais recentes para exibir
      }
    } catch (error) {
      console.error('Erro ao carregar dados do dashboard:', error.message);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div className="text-center py-12 text-gray-400 font-medium animate-pulse">Carregando métricas...</div>;
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">📊 Dashboard Geral</h1>
        <p className="text-sm text-gray-500 mt-1">Métricas financeiras e operacionais consolidadas.</p>
      </div>
      
      {/* Grid de Cards Estatísticos - Totalmente Responsivo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl"><Calendar size={24} /></div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Eventos Total</p>
            <p className="text-2xl font-bold text-gray-800">{stats.totalEvents}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl"><DollarSign size={24} /></div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Gasto Real</p>
            <p className="text-2xl font-bold text-gray-800">
              R$ {stats.totalSpent.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-red-50 text-red-600 rounded-xl"><AlertTriangle size={24} /></div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Pendentes de Pago</p>
            <p className="text-2xl font-bold text-red-600">{stats.unpaidCount}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-xl"><CheckCircle size={24} /></div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Concluídos</p>
            <p className="text-2xl font-bold text-purple-600">{stats.completedCount}</p>
          </div>
        </div>
      </div>

      {/* Seção de Eventos Recentes */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900 mb-4">📅 Eventos Planejados Recentemente</h2>
        
        {recentEvents.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-sm">Nenhum evento cadastrado ainda. Vá até a aba de Eventos para começar.</div>
        ) : (
          <div className="divide-y divide-gray-50">
            {recentEvents.map((event) => (
              <div key={event.id} className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="flex items-start space-x-3">
                  <div className="p-2 bg-gray-50 text-gray-400 rounded-lg hidden sm:block"><Building2 size={18} /></div>
                  <div>
                    <h4 className="font-semibold text-gray-800 text-sm">{event.name}</h4>
                    <p className="text-xs text-gray-400 mt-0.5">{event.company} • {event.location || 'Local não definido'}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 justify-between sm:justify-end">
                  <span className="text-xs font-medium text-gray-600">
                    {event.date ? new Date(event.date).toLocaleDateString('pt-BR') : 'Sem data'}
                  </span>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                    event.status === 'Concluído' ? 'bg-green-50 text-green-700' :
                    event.status === 'Cancelado' ? 'bg-red-50 text-red-700' : 'bg-blue-50 text-blue-700'
                  }`}>
                    {event.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}