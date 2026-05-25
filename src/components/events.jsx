import React, { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { Plus, X, Calendar, MapPin, DollarSign, Users, Trash2 } from 'lucide-react';

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  
  // Formulário estruturado conforme a modelagem relacional do Postgres
  const [formData, setFormData] = useState({
    name: '', company: 'UNEF', type: 'institucional', date: '',
    location: '', estimated_public: '', status: 'Planejado',
    payment_status: 'Não pago', budgeted_value: '', actual_value: ''
  });

  useEffect(() => {
    fetchEvents();
  }, []);

  async function fetchEvents() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setEvents(data || []);
    } catch (error) {
      alert('Erro ao buscar eventos: ' + error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      // Captura o ID do usuário autenticado no momento da requisição para obedecer o RLS
      const { data: { user } } = await supabase.auth.getUser();
      
      const payload = {
        ...formData,
        user_id: user.id,
        estimated_public: parseInt(formData.estimated_public) || null,
        budgeted_value: parseFloat(formData.budgeted_value) || 0,
        actual_value: parseFloat(formData.actual_value) || 0,
        date: formData.date || null
      };

      const { error } = await supabase.from('events').insert([payload]);
      if (error) throw error;

      setShowModal(false);
      setFormData({
        name: '', company: 'UNEF', type: 'institucional', date: '',
        location: '', estimated_public: '', status: 'Planejado',
        payment_status: 'Não pago', budgeted_value: '', actual_value: ''
      });
      fetchEvents();
    } catch (error) {
      alert('Erro ao salvar evento: ' + error.message);
    }
  }

  async function handleDelete(id) {
    if (confirm('Tem certeza que deseja remover permanentemente este evento e seus subitens?')) {
      try {
        const { error } = await supabase.from('events').delete().eq('id', id);
        if (error) throw error;
        fetchEvents();
      } catch (error) {
        alert('Erro ao deletar: ' + error.message);
      }
    }
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">📅 Controle de Eventos</h1>
          <p className="text-sm text-gray-500 mt-1">Planejamento estratégico e cronogramas financeiros.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-5 rounded-xl transition shadow-lg shadow-blue-500/20"
        >
          <Plus size={18} />
          <span>Novo Evento</span>
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400 font-medium animate-pulse">Buscando eventos da base...</div>
      ) : events.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center text-gray-400 text-sm">
          Nenhum evento registrado no sistema. Clique em "Novo Evento" para criar o primeiro.
        </div>
      ) : (
        /* Grid responsiva de Cards de Eventos */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => (
            <div key={event.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-start justify-between space-x-2">
                  <div>
                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md">{event.company}</span>
                    <h3 className="font-bold text-gray-800 text-lg mt-2 truncate max-w-[200px]">{event.name}</h3>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                    event.status === 'Concluído' ? 'bg-green-50 text-green-700' :
                    event.status === 'Cancelado' ? 'bg-red-50 text-red-700' : 'bg-blue-50 text-blue-700'
                  }`}>{event.status}</span>
                </div>
                
                <div className="mt-4 space-y-2 text-sm text-gray-500">
                  <div className="flex items-center space-x-2"><Calendar size={16} /> <span>{event.date ? new Date(event.date).toLocaleDateString('pt-BR') : 'Data não informada'}</span></div>
                  <div className="flex items-center space-x-2"><MapPin size={16} /> <span className="truncate">{event.location || 'Local indefinido'}</span></div>
                  <div className="flex items-center space-x-2"><Users size={16} /> <span>Público: {event.estimated_public || '-'} pessoas</span></div>
                </div>
              </div>

              <div className="border-t border-gray-50 pt-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase font-bold tracking-wider text-gray-400">Orçado vs Gasto</p>
                  <p className="text-sm font-bold text-gray-700">R$ {event.budgeted_value} <span className="text-xs font-normal text-gray-400">/ R$ {event.actual_value}</span></p>
                </div>
                <button onClick={() => handleDelete(event.id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL FORMULÁRIO RESPONSIVO */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 md:p-8 space-y-6 shadow-2xl">
            <div className="flex justify-between items-center border-b border-gray-100 pb-4">
              <h2 className="text-xl font-bold text-gray-900">Configurar Novo Evento</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-gray-500 mb-1">Nome do Evento</label>
                <input type="text" required className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Empresa Realizadora</label>
                <select className="w-full p-3 border border-gray-200 rounded-xl outline-none bg-white text-sm" value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})}>
                  <option>UNEF</option>
                  <option>UNIFAN</option>
                  <option>Grupo Nobre</option>
                  <option>Outra</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Tipo de Evento</label>
                <select className="w-full p-3 border border-gray-200 rounded-xl outline-none bg-white text-sm" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                  <option value="institucional">Institucional</option>
                  <option value="acadêmico">Acadêmico</option>
                  <option value="social">Social</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Data de Execução</label>
                <input type="date" className="w-full p-3 border border-gray-200 rounded-xl outline-none text-sm" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Localização / Espaço</label>
                <input type="text" className="w-full p-3 border border-gray-200 rounded-xl outline-none text-sm" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Público Estimado (Pessoas)</label>
                <input type="number" className="w-full p-3 border border-gray-200 rounded-xl outline-none text-sm" value={formData.estimated_public} onChange={e => setFormData({...formData, estimated_public: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Status Operacional</label>
                <select className="w-full p-3 border border-gray-200 rounded-xl outline-none bg-white text-sm" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                  <option>Planejado</option>
                  <option>Em andamento</option>
                  <option>Concluído</option>
                  <option>Cancelado</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Valor Previsto / Orçado (R$)</label>
                <input type="number" step="0.01" className="w-full p-3 border border-gray-200 rounded-xl outline-none text-sm" value={formData.budgeted_value} onChange={e => setFormData({...formData, budgeted_value: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Valor Real Gasto (R$)</label>
                <input type="number" step="0.01" className="w-full p-3 border border-gray-200 rounded-xl outline-none text-sm" value={formData.actual_value} onChange={e => setFormData({...formData, actual_value: e.target.value})} />
              </div>
              <div className="md:col-span-2 pt-4">
                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition shadow-lg">Salvar Evento na Base</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}