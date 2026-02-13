
import React, { useState, useEffect, useCallback } from 'react';
import { useStore } from '../store';
import { ClipboardList, StickyNote, Plus, Trash2, CheckSquare, Save, RefreshCw } from 'lucide-react';

export const Organization: React.FC = () => {
  const { user, tasks, notes, addTask, toggleTask, deleteTask, saveNote } = useStore();
  const [newTaskText, setNewTaskText] = useState('');
  const [localNote, setLocalNote] = useState(notes);
  const [isSavingNote, setIsSavingNote] = useState(false);

  useEffect(() => {
    setLocalNote(notes);
  }, [notes]);

  const handleAddTask = () => {
    if (!newTaskText.trim()) return;
    addTask(newTaskText);
    setNewTaskText('');
  };

  // Debounce note saving
  useEffect(() => {
    const timer = setTimeout(() => {
      if (localNote !== notes) {
        setIsSavingNote(true);
        saveNote(localNote).finally(() => setIsSavingNote(false));
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [localNote, notes, saveNote]);

  return (
    <div className="space-y-6 h-[calc(100vh-100px)] flex flex-col">
      <div className="flex justify-between items-center">
        <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Minha Organização</h2>
            <p className="text-gray-500 dark:text-zinc-400">Gerencie suas tarefas e anotações sincronizadas em qualquer dispositivo.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-0">
        
        {/* Checklist Section */}
        <div className="bg-white dark:bg-dark-800 rounded-xl border border-gray-200 dark:border-zinc-700 flex flex-col overflow-hidden shadow-lg">
            <div className="p-4 border-b border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-dark-900/50 flex justify-between items-center">
                <div className="flex items-center gap-2 font-bold text-gray-900 dark:text-white">
                    <CheckSquare size={20} className="text-brand-500" /> 
                    Checklist de Tarefas
                </div>
                <span className="text-xs text-gray-500 dark:text-zinc-500">{tasks.filter(t => t.done).length}/{tasks.length} concluídas</span>
            </div>
            
            <div className="p-4 flex gap-2 border-b border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-dark-900/30">
                <input 
                    placeholder="Adicionar nova tarefa..." 
                    className="flex-1 bg-white dark:bg-dark-900 border border-gray-300 dark:border-zinc-600 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-600 outline-none" 
                    value={newTaskText} 
                    onChange={e => setNewTaskText(e.target.value)} 
                    onKeyPress={e => e.key === 'Enter' && handleAddTask()} 
                />
                <button onClick={handleAddTask} className="bg-brand-600 hover:bg-brand-700 text-white p-2 rounded-lg transition-colors">
                    <Plus size={20} />
                </button>
            </div>

            <div className="p-2 flex-1 overflow-y-auto space-y-1 bg-white dark:bg-dark-800">
                {tasks.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400 dark:text-zinc-600">
                        <ClipboardList size={48} className="mb-2 opacity-50" />
                        <p>Nenhuma tarefa pendente.</p>
                    </div>
                )}
                {tasks.map(t => (
                    <div key={t.id} className={`flex items-center gap-3 p-3 rounded-lg group transition-colors ${t.done ? 'bg-gray-100 dark:bg-zinc-800/30' : 'bg-white dark:bg-dark-900 hover:bg-gray-50 dark:hover:bg-zinc-800'}`}>
                        <input 
                            type="checkbox" 
                            checked={t.done} 
                            onChange={() => toggleTask(t.id)} 
                            className="w-5 h-5 accent-brand-600 rounded cursor-pointer" 
                        />
                        <span className={`flex-1 text-sm ${t.done ? 'line-through text-gray-400 dark:text-zinc-600' : 'text-gray-800 dark:text-zinc-200'}`}>
                            {t.text}
                        </span>
                        <button onClick={() => deleteTask(t.id)} className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1">
                            <Trash2 size={16} />
                        </button>
                    </div>
                ))}
            </div>
        </div>

        {/* Notepad Section */}
        <div className="bg-white dark:bg-dark-800 rounded-xl border border-gray-200 dark:border-zinc-700 flex flex-col overflow-hidden shadow-lg">
            <div className="p-4 border-b border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-dark-900/50 flex items-center justify-between font-bold text-gray-900 dark:text-white">
                <div className="flex items-center gap-2">
                    <StickyNote size={20} className="text-yellow-500" /> 
                    Bloco de Notas
                </div>
                {isSavingNote && <RefreshCw size={14} className="animate-spin text-brand-500" />}
            </div>
            <div className="flex-1 relative bg-white dark:bg-dark-800">
                <textarea 
                    className="w-full h-full bg-transparent p-6 text-gray-800 dark:text-zinc-300 outline-none resize-none leading-relaxed text-sm font-mono" 
                    placeholder="Digite suas anotações aqui..." 
                    value={localNote} 
                    onChange={e => setLocalNote(e.target.value)} 
                />
                <div className="absolute bottom-4 right-4 text-[10px] text-gray-400 dark:text-zinc-600 flex items-center gap-1 uppercase font-black tracking-widest">
                    <Save size={12} /> Nuvem Sincronizada
                </div>
            </div>
        </div>

      </div>
    </div>
  );
};
