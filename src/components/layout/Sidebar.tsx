
import { NavLink, Link } from 'react-router-dom';
import { Home, Map, MessageSquare, TrendingUp, Settings, Brain, Hexagon } from 'lucide-react';
import { cn } from '../ui';

const menuItems = [
  { name: 'Home', path: '/', icon: Home },
  { name: 'Roadmaps', path: '/roadmaps', icon: Map },
  { name: 'AI Mentor', path: '/chat', icon: MessageSquare },

  { name: 'Progress', path: '/progress', icon: TrendingUp },
  { name: 'AptiCheck', path: '/aptitude', icon: Brain },
];

export function Sidebar() {
  return (
    <aside className="w-[280px] h-screen p-6 fixed left-0 top-0">
      <div className="glass-panel w-full h-full rounded-3xl p-6 flex flex-col relative border-neon-green/20">
        <div className="mb-10 px-4">
          <Link to="/" className="block hover:opacity-80 transition-opacity">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-neon-green/20 flex items-center justify-center border border-neon-green/30 shadow-[0_0_15px_rgba(var(--color-neon-green),0.3)]">
                <Hexagon className="w-5 h-5 text-neon-green fill-neon-green/20" />
              </div>
              <h1 className="text-2xl font-bold font-poppins tracking-tight">
                <span className="text-text-primary">Skill</span>
                <span className="text-neon-green">Matrix</span>
              </h1>
            </div>
          </Link>
        </div>

        <nav className="flex-1 space-y-2">
          {menuItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) => cn(
                "flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300 group",
                isActive 
                  ? "bg-dark-700 text-neon-green shadow-[inset_0_0_20px_rgba(57,255,20,0.05)] border border-neon-green/10" 
                  : "text-text-secondary hover:text-text-primary hover:bg-white/5"
              )}
            >
              <item.icon className={cn("w-5 h-5", "group-hover:text-neon-green transition-colors")} />
              <span className="font-medium text-sm">{item.name}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto pt-4 border-t border-dark-border">
          <NavLink
            to="/settings"
            className={({ isActive }) => cn(
              "flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300 group",
              isActive 
                ? "bg-dark-700 text-neon-green border border-neon-green/10" 
                : "text-text-secondary hover:text-text-primary hover:bg-white/5"
            )}
          >
            <Settings className="w-5 h-5 group-hover:text-neon-green transition-colors" />
            <span className="font-medium text-sm">Settings</span>
          </NavLink>
        </div>
      </div>
    </aside>
  );
}
