import React, { useState } from 'react';
import { Menu, X, LogOut, Calendar, LayoutDashboard, Users } from 'lucide-react';
import { supabase } from '../supabaseClient';

export default function Layout({ children, currentPage, setCurrentPage, user }) {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: 'events', label: 'Eventos', icon: <Calendar size={20} /> },
    { id: 'suppliers', label: 'Fornecedores', icon: <Users size={20} /> },
  ];

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* MENU MOBILE */}
      <header className="bg-white border-b border-gray-100 p-4 flex justify-between items-center md:hidden shadow-sm">
        <span className="font-bold text-xl text-blue-600">EventManager</span>
        <button onClick={() => setIsOpen(!isOpen)} className="text-gray-600">
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {/* SIDEBAR DESKTOP */}
      <aside className={`fixed inset-y-0 left-0 z-50 bg-white border-r border-gray-100 p-6 w-64 transform transition-transform duration-300 md:relative md:transform-none flex flex-col justify-between ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="space-y-8">
          <div className="hidden md:block"><span className="font-extrabold text-2xl text-blue-600">EventManager</span></div>
          <nav className="space-y-1">
            {menuItems.map((item) => (
              <button key={item.id} onClick={() => { setCurrentPage(item.id); setIsOpen(false); }} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${currentPage === item.id ? 'bg-blue-50 text-blue-600' : 'text-gray-500 hover:bg-gray-50'}`}>
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
        <div className="border-t border-gray-100 pt-4 space-y-3">
          <div className="px-2">
            <p className="text-xs text-gray-400">Usuário:</p>
            <p className="text-sm font-bold text-gray-700 truncate">{user?.email}</p>
          </div>
          <button onClick={handleLogout} className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-50 transition">
            <LogOut size={20} />
            <span>Sair</span>
          </button>
        </div>
      </aside>

      {isOpen && <div onClick={() => setIsOpen(false)} className="fixed inset-0 bg-black/20 z-40 md:hidden" />}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">{children}</main>
    </div>
  );
}