
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';

export function MainLayout() {
  return (
    <div className="min-h-screen bg-dark-900 text-text-primary flex relative overflow-hidden">
      {/* Sage/Forest Green Gradient Background */}
      <div 
        className="fixed inset-0 pointer-events-none z-0" 
        style={{ 
          background: "linear-gradient(to bottom, #DAF1DE 0%, #8EB69B 25%, #163832 60%, #051F20 100%)",
          opacity: 0.15
        }} 
      />
      
      <Sidebar />
      
      <main className="flex-1 ml-[280px] p-6 min-h-screen">
        <div className="max-w-[1400px] mx-auto w-full h-full">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
