import { useState } from "react";
import { LogOut, UserCircle, Menu, ChevronDown } from "lucide-react";

import { useAuth } from "../context/useAuth";

interface NavbarProps {
  onToggleSidebar: () => void;
}

export default function Navbar({ onToggleSidebar }: NavbarProps) {
  const { user, logout } = useAuth();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const handleLogout = async () => {
    setIsDropdownOpen(false);

    try {
      await logout();
    } catch {
      console.error("Logout failed.");
    }
  };

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-3 sm:px-5 lg:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Open sidebar"
          className="shrink-0 rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 md:hidden"
        >
          <Menu size={22} />
        </button>

        <h1 className="truncate text-sm font-semibold text-slate-800 sm:text-lg">
          Warehouse Management System
        </h1>
      </div>

      <div className="relative ml-2 shrink-0">
        <button
          type="button"
          onClick={() => setIsDropdownOpen((previous) => !previous)}
          aria-expanded={isDropdownOpen}
          aria-haspopup="true"
          className="flex items-center gap-1 rounded-lg px-1 py-2 transition-colors hover:bg-slate-100 sm:gap-3 sm:px-3"
        >
          <UserCircle size={30} className="shrink-0 text-slate-400" />

          <div className="hidden text-left sm:block">
            <p className="max-w-32 truncate text-sm font-semibold text-slate-800">
              {user?.username}
            </p>
            <p className="text-xs capitalize text-slate-500">{user?.role}</p>
          </div>

          <ChevronDown
            size={16}
            className={`text-slate-500 transition-transform ${
              isDropdownOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {isDropdownOpen && (
          <div className="absolute right-0 top-full z-70 mt-2 w-52 rounded-lg border border-slate-200 bg-white p-2 shadow-lg">
            <div className="border-b border-slate-100 px-3 py-2 sm:hidden">
              <p className="truncate text-sm font-semibold text-slate-800">
                {user?.username}
              </p>
              <p className="text-xs capitalize text-slate-500">{user?.role}</p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-red-600"
            >
              <LogOut size={17} />
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
