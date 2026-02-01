import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChefHat, ClipboardList } from 'lucide-react';

const Navbar = () => {
  const location = useLocation();

  const navItems = [
    {
      path: '/menu',
      label: 'Menu Management',
      icon: ChefHat
    },
    {
      path: '/orders',
      label: 'Orders Dashboard',
      icon: ClipboardList
    }
  ];

  return (
    <nav className="bg-white shadow-md">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            <h1 className="text-xl font-bold text-gray-800">
              Restaurant Admin
            </h1>
            <div className="flex space-x-4">
              {navItems.map(({ path, label, icon: Icon }) => (
                <Link
                  key={path}
                  to={path}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    location.pathname === path
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;