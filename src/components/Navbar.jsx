import { useState } from 'react';
import { Menu, X, Bell, User } from 'lucide-react';

export default function Navbar({ onMenuClick, title }) {
  const [notifications] = useState(0);

  return (
    <nav className="bg-white border-b border-border sticky top-0 z-50">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-4">
            <button
              onClick={onMenuClick}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Menu className="w-6 h-6 text-text" />
            </button>
            <h1 className="text-xl font-semibold text-text hidden sm:block">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors">
              <Bell className="w-5 h-5 text-text-muted" />
              {notifications > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-danger rounded-full"></span>
              )}
            </button>
            <div className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <span className="hidden sm:block text-sm font-medium text-text">
                Shop Owner
              </span>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
