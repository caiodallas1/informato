import React, { useState, useEffect } from 'react';
import { useStore } from '../store';
import { Search, Package, Check, Clock, PenTool, CreditCard, ArrowLeft, FileText } from 'lucide-react';
import { OrderStatus } from '../types';

interface ClientPortalProps {
    onBack: () => void;
    initialOrderId?: string;
}

export const ClientPortal: React.FC<ClientPortalProps> = ({ onBack, initialOrderId }) => {
    const { orders } = useStore();
    const [searchId, setSearchId] = useState(initialOrderId || '');
    const [foundOrder, setFoundOrder] = useState<any | null>(null);
    const [hasSearched, setHasSearched] = useState(!!initialOrderId);

    // Auto-search if ID provided (e.g. from URL)
    useEffect(() => {
        if (initialOrderId) {
            doSearch(initialOrderId);
        }
    }, [initialOrderId, orders]); // Re-run if orders update (Real-time updates)

    const doSearch = (id: string) => {
        const order = orders.find(o => o.id === id || o.id.slice(0, 8) === id);
        setFoundOrder(order || null);
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        doSearch(searchId);
        setHasSearched(true);
    };

    const STATUS_STEPS: { id: OrderStatus; label: string; icon: any }[] = [
        { id: 'art_creation', label: 'Criação de Arte', icon: PenTool },
        { id: 'waiting_payment', label: 'Aguardando Pagamento', icon: CreditCard },
        { id: 'production', label: 'Em Produção', icon: Package },
        { id: 'ready', label: 'Pronto para Retirada', icon: Check },
    ];

    const getCurrentStepIndex = (status: OrderStatus) => STATUS_STEPS.findIndex(s => s.id === status);

    // Helper to parse
    const parseDateLocal = (dateStr: string | undefined) => {
        if (!dateStr) return null;
        if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
            const [y, m, d] = dateStr.split('-').map(Number);
            return new Date(y, m - 1, d);
        }
        return new Date(dateStr);
    };

    const deadlineDate = foundOrder ? parseDateLocal(foundOrder.deadline) : null;

    return (
        <div className="min-h-screen bg-dark-950 flex flex-col items-center justify-center p-4">
            <button onClick={onBack} className="absolute top-4 left-4 text-zinc-400 hover:text-white flex items-center gap-2">
                <ArrowLeft size={20} /> Voltar ao Login
            </button>

            <div className="max-w-md w-full">
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-bold text-white mb-2">Acompanhe seu Pedido</h1>
                    <p className="text-zinc-500">Digite o código do pedido ou use o link fornecido.</p>
                </div>

                {!initialOrderId && (
                    <form onSubmit={handleSearch} className="flex gap-2 mb-10">
                        <input 
                            type="text" 
                            placeholder="Ex: 173998..." 
                            className="flex-1 bg-dark-800 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-brand-600 outline-none"
                            value={searchId}
                            onChange={e => setSearchId(e.target.value)}
                        />
                        <button type="submit" className="bg-brand-600 text-white p-3 rounded-lg hover:bg-brand-700 transition-colors">
                            <Search size={20} />
                        </button>
                    </form>
                )}

                {hasSearched && !foundOrder && (
                    <div className="text-center p-8 bg-dark-900 rounded-xl border border-zinc-800">
                        <Package size={48} className="mx-auto text-zinc-700 mb-4" />
                        <p className="text-zinc-400">Nenhum pedido encontrado. Verifique o código ou o link.</p>
                    </div>
                )}

                {foundOrder && (
                    <div className="bg-dark-800 rounded-2xl border border-zinc-700 overflow-hidden shadow-2xl animate-fade-in">
                        {foundOrder.referenceAttachment && (
                            <div className="w-full bg-dark-900 border-b border-zinc-700">
                                {foundOrder.referenceAttachment.type === 'image' ? (
                                    <div className="h-40 w-full bg-cover bg-center" style={{backgroundImage: `url(${foundOrder.referenceAttachment.url})`}} />
                                ) : (
                                    <div className="h-40 w-full flex flex-col items-center justify-center p-4">
                                        <FileText size={40} className="text-zinc-500 mb-2" />
                                        <p className="text-zinc-400 text-sm font-medium">{foundOrder.referenceAttachment.name}</p>
                                    </div>
                                )}
                            </div>
                        )}
                        <div className="p-6">
                            <div className="mb-6">
                                <h2 className="text-xl font-bold text-white mb-1">{foundOrder.clientName}</h2>
                                <p className="text-sm text-zinc-400">Pedido #{foundOrder.id.slice(0, 8)}</p>
                                <p className="mt-2 text-zinc-300 text-sm bg-dark-900 p-3 rounded border border-zinc-700/50">
                                    {foundOrder.description}
                                </p>
                            </div>

                            <div className="space-y-6 relative mb-8">
                                <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-zinc-700" />
                                
                                {STATUS_STEPS.map((step, idx) => {
                                    const currentIdx = getCurrentStepIndex(foundOrder.status);
                                    const isCompleted = idx <= currentIdx;
                                    const isCurrent = idx === currentIdx;

                                    return (
                                        <div key={step.id} className="relative flex items-center gap-4">
                                            <div className={`
                                                relative z-10 w-8 h-8 rounded-full flex items-center justify-center border-2 
                                                ${isCompleted ? 'bg-brand-600 border-brand-600 text-white' : 'bg-dark-900 border-zinc-600 text-zinc-600'}
                                                transition-colors duration-300
                                            `}>
                                                <step.icon size={14} />
                                            </div>
                                            <div>
                                                <p className={`font-medium ${isCompleted ? 'text-white' : 'text-zinc-500'}`}>{step.label}</p>
                                                {isCurrent && <p className="text-xs text-brand-500 animate-pulse font-medium">Status Atual</p>}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="pt-6 border-t border-zinc-700">
                                <h4 className="text-sm font-semibold text-zinc-300 mb-3">Itens do Pedido</h4>
                                <div className="space-y-2">
                                    {foundOrder.items.map((item: any, i: number) => (
                                        <div key={i} className="flex items-center justify-between text-sm bg-dark-900/50 p-2 rounded">
                                            <span className="text-zinc-300">{item.name}</span>
                                            <span className="bg-zinc-800 text-zinc-200 px-2 py-0.5 rounded text-xs font-bold">{item.quantity}x</span>
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-6 flex items-center gap-2 text-sm text-zinc-500 justify-center">
                                    <Clock size={14} /> Previsão de entrega: {deadlineDate ? deadlineDate.toLocaleDateString() : 'A definir'}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};