
import React, { useState, useEffect } from 'react';
import { AppProvider, useStore } from './store';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Orders } from './pages/Orders';
import { Chat } from './pages/Chat';
import { Media } from './pages/Media';
import { ClientPortal } from './pages/ClientPortal';
import { AdminUsers } from './pages/AdminUsers';
import { ProductionAtila } from './pages/ProductionAtila';
import { ProductionDudu } from './pages/ProductionDudu';
import { Organization } from './pages/Organization';
import { Finance } from './pages/Finance';
import { Comunicacao } from './pages/Comunicacao';
import { Sublimacao } from './pages/Sublimacao';
import { Loader2 } from 'lucide-react';

const MainApp: React.FC = () => {
  const { user, isLoading } = useStore();
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [isClientPortal, setIsClientPortal] = useState(false);
  const [portalOrderId, setPortalOrderId] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get('orderId');
    if (orderId) { setPortalOrderId(orderId); setIsClientPortal(true); }
  }, []);

  if (isLoading) {
      return (
          <div className="min-h-screen bg-dark-950 flex flex-col items-center justify-center text-white font-sans">
              <div className="w-16 h-16 bg-brand-600 rounded-2xl flex items-center justify-center mb-6 shadow-2xl animate-bounce">
                  <span className="text-3xl font-black">I</span>
              </div>
              <p className="text-zinc-500 font-bold tracking-widest uppercase text-xs mt-4">Informato App</p>
          </div>
      );
  }

  if (isClientPortal) {
      return (<ClientPortal initialOrderId={portalOrderId || undefined} onBack={() => { setIsClientPortal(false); setPortalOrderId(null); window.history.pushState({}, '', window.location.pathname); }} />);
  }

  if (!user) return <Login onClientPortal={() => setIsClientPortal(true)} />;

  if (user.role === 'production_atila') return <ProductionAtila />;
  if (user.role === 'production_dudu') return <ProductionDudu />;

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard': return <Dashboard />;
      case 'admin_users': return user.role === 'admin' ? <AdminUsers /> : <Dashboard />;
      case 'organization': return <Organization />;
      case 'finance': return <Finance />;
      case 'orders': return <Orders />;
      case 'chat': return <Chat />;
      case 'media': return <Media />;
      case 'comunicacao': return <Comunicacao />;
      case 'sublimacao': return <Sublimacao />;
      default: return <Dashboard />;
    }
  };

  return (
    <Layout currentPage={currentPage} onNavigate={setCurrentPage}>
      {renderPage()}
    </Layout>
  );
};

const App: React.FC = () => (<AppProvider><MainApp /></AppProvider>);
export default App;
