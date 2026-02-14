
import React, { useState, useEffect } from 'react';
import { useStore } from '../store';
import { ClipboardList, StickyNote, Plus, Trash2, CheckSquare, Save, RefreshCw, Calendar as CalendarIcon, ArrowLeft, MoreVertical, Flag } from 'lucide-react';
import { Note } from '../types';

export const Organization: React.FC = () => {
  const { user, tasks, notes, addTask, toggleTask, deleteTask, saveNote, deleteNote } = useStore();
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'low' | 'medium' | 'high'>('medium');
  
  const [activeNote, setActiveNote] = useState<Partial<Note> | null>(null);
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [isSavingNote, setIsSavingNote] = useState(false);

  const handleAddTask = () => {
    if (!newTaskText.trim()) return;
    addTask(newTaskText, newTaskPriority);
    setNewTaskText('');
  };

  const handleCreateNote = () => {
      setActiveNote({
          title: 'Nova Anotação',
          content: '',
          date: new Date().toISOString().split('T')[0]
      });
      setIsEditingNote(true);
  };

  const handleSaveNote = async () => {
      if (!activeNote) return;
      setIsSavingNote(true);
      try {
          await saveNote(activeNote);
          setIsEditingNote(false);
          setActiveNote(null);
      } finally { setIsSavingNote(false); }
  };

  const sortedTasks = [...tasks].sort((a,b) => {
      if (a.done === b.done) {
          const priorityVal = { high: 3, medium: 2, low: 1 };
          return (priorityVal[b.priority || 'medium'] - priorityVal[a.priority || 'medium']);
      }
      return a.done ? 1 : -1;
  });

  return (
    <div className="space-y-6 h-[calc(100vh-100px)] flex flex-col">
      <div className="flex justify-between items-center">
        <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Minha Organização</h2>
            <p className="text-gray-500 dark:text-zinc-400">Gerencie múltiplas notas por data e suas tarefas pendentes.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-0">
        
        {/* Checklist Section */}
        <div className="bg-white dark:bg-dark-800 rounded-2xl border border-gray-200 dark:border-zinc-700 flex flex-col overflow-hidden shadow-sm">
            <div className="p-5 border-b border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-dark-900/50 flex justify-between items-center">
                <div className="flex items-center gap-2 font-bold text-gray-900 dark:text-white">
                    <CheckSquare size={20} className="text-brand-500" /> Checklist Produtivo
                </div>
            </div>
            
            <div className="p-4 bg-gray-50 dark:bg-dark-900/30 border-b border-gray-200 dark:border-zinc-700 flex flex-col gap-3">
                <div className="flex gap-2">
                    <input 
                        placeholder="Adicionar nova tarefa..." 
                        className="flex-1 bg-white dark:bg-dark-900 border border-gray-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-brand-600 transition-all" 
                        value={newTaskText} 
                        onChange={e => setNewTaskText(e.target.value)} 
                        onKeyPress={e => e.key === 'Enter' && handleAddTask()} 
                    />
                    <button onClick={handleAddTask} className="bg-brand-600 hover:bg-brand-700 text-white p-3 rounded-xl transition-all shadow-lg shadow-brand-600/20 active:scale-95">
                        <Plus size={24} />
                    </button>
                </div>
                <div className="flex gap-2 justify-center">
                    {(['low', 'medium', 'high'] as const).map(p => (
                        <button key={p} onClick={() => setNewTaskPriority(p)} className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all ${newTaskPriority === p ? 'bg-brand-600 border-brand-600 text-white' : 'bg-white dark:bg-dark-900 border-gray-200 dark:border-zinc-700 text-gray-400'}`}>
                            {p === 'low' ? 'Baixa' : p === 'medium' ? 'Média' : 'Alta'}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {sortedTasks.map(t => (
                    <div key={t.id} className={`flex items-center gap-4 p-4 rounded-2xl group transition-all border ${t.done ? 'bg-gray-50 dark:bg-zinc-800/30 border-transparent opacity-60' : 'bg-white dark:bg-dark-900 border-gray-100 dark:border-zinc-700 hover:border-brand-500/30 shadow-sm'}`}>
                        <button onClick={() => toggleTask(t.id)} className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${t.done ? 'bg-green-500 border-green-500 text-white' : 'border-gray-300 dark:border-zinc-600 hover:border-brand-500'}`}>
                            {t.done && <CheckSquare size={14} />}
                        </button>
                        <div className="flex-1 min-w-0">
                            <span className={`text-sm block truncate ${t.done ? 'line-through text-gray-400' : 'text-gray-800 dark:text-zinc-200 font-medium'}`}>{t.text}</span>
                            {!t.done && <div className={`text-[8px] font-black uppercase tracking-widest mt-1 ${t.priority === 'high' ? 'text-red-500' : t.priority === 'medium' ? 'text-orange-500' : 'text-blue-500'}`}>{t.priority}</div>}
                        </div>
                        <button onClick={() => deleteTask(t.id)} className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={16}/></button>
                    </div>
                ))}
            </div>
        </div>

        {/* Notes Section */}
        <div className="bg-white dark:bg-dark-800 rounded-2xl border border-gray-200 dark:border-zinc-700 flex flex-col overflow-hidden shadow-sm">
            {isEditingNote ? (
                <div className="flex flex-col h-full animate-fade-in">
                    <div className="p-4 bg-gray-50 dark:bg-dark-900 flex justify-between items-center border-b border-gray-200 dark:border-zinc-700">
                        <button onClick={() => setIsEditingNote(false)} className="text-gray-500 flex items-center gap-1 text-xs font-bold hover:text-brand-600 transition-colors"><ArrowLeft size={16}/> Voltar</button>
                        <button onClick={handleSaveNote} disabled={isSavingNote} className="bg-brand-600 text-white px-4 py-2 rounded-xl text-xs font-black shadow-lg flex items-center gap-2">
                            {isSavingNote ? <RefreshCw size={14} className="animate-spin"/> : <Save size={14}/>} SALVAR NOTA
                        </button>
                    </div>
                    <div className="flex-1 flex flex-col p-6 space-y-4">
                        <input value={activeNote?.date || ''} onChange={e => setActiveNote({...activeNote!, date: e.target.value})} type="date" className="bg-transparent text-gray-400 font-mono text-xs outline-none" />
                        <input value={activeNote?.title || ''} onChange={e => setActiveNote({...activeNote!, title: e.target.value})} placeholder="Título da Nota..." className="bg-transparent text-2xl font-black text-gray-900 dark:text-white outline-none" />
                        <textarea value={activeNote?.content || ''} onChange={e => setActiveNote({...activeNote!, content: e.target.value})} placeholder="Comece a escrever aqui..." className="flex-1 bg-transparent text-gray-700 dark:text-zinc-300 outline-none resize-none leading-relaxed" />
                    </div>
                </div>
            ) : (
                <div className="flex flex-col h-full">
                    <div className="p-5 border-b border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-dark-900/50 flex items-center justify-between font-bold text-gray-900 dark:text-white">
                        <div className="flex items-center gap-2"><StickyNote size={20} className="text-yellow-500" /> Bloco de Notas</div>
                        <button onClick={handleCreateNote} className="bg-brand-600 text-white p-2 rounded-xl shadow-lg hover:scale-110 transition-transform"><Plus size={18}/></button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                        {notes.length === 0 && (
                            <div className="h-full flex flex-col items-center justify-center text-gray-400 opacity-50">
                                <StickyNote size={48} className="mb-2" />
                                <p>Sem anotações ainda.</p>
                            </div>
                        )}
                        {notes.map(note => (
                            <div key={note.id} onClick={() => { setActiveNote(note); setIsEditingNote(true); }} className="bg-gray-50 dark:bg-dark-900/50 p-5 rounded-2xl border border-gray-100 dark:border-zinc-700 cursor-pointer hover:border-brand-500/50 transition-all group">
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="font-bold text-gray-900 dark:text-white group-hover:text-brand-600 transition-colors">{note.title}</h4>
                                    <button onClick={(e) => { e.stopPropagation(); deleteNote(note.id); }} className="text-gray-300 hover:text-red-500"><Trash2 size={14}/></button>
                                </div>
                                <p className="text-xs text-gray-500 dark:text-zinc-400 line-clamp-2 mb-3">{note.content}</p>
                                <div className="flex items-center gap-2 text-[10px] text-gray-400 font-black uppercase tracking-widest">
                                    <CalendarIcon size={12}/> {new Date(note.date + 'T12:00:00').toLocaleDateString()}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};
