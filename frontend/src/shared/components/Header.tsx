import React from 'react';

export const Header: React.FC = () => (
  <header className="bg-gradient-to-r from-sky-700 to-sky-900 text-white px-6 py-4 shadow">
    <div className="max-w-6xl mx-auto flex items-center justify-between">
      <div className="flex items-center gap-2 font-extrabold text-2xl tracking-tight">
        <span className="bg-orange-500 px-2 py-0.5 rounded text-white">My</span>trip
      </div>
    </div>
  </header>
);
