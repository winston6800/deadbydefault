
import React from 'react';
import { useAuth } from './contexts/AuthContext';
import AuthPage from './components/AuthPage';
import MainApp from './components/MainApp';

const App: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin mb-4 mx-auto"></div>
          <p className="mono text-[10px] text-neutral-500 uppercase tracking-widest">Initializing Protocol</p>
        </div>
      </div>
    );
  }

  return user ? <MainApp /> : <AuthPage />;
};

export default App;
