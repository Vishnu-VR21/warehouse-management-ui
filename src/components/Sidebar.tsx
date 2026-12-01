import { NavLink } from "react-router-dom";
import { LayoutDashboard, Warehouse, Package, Users, X } from "lucide-react";

import { useAuth } from "../context/useAuth";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user } = useAuth();

  const menuItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
      roles: ["admin", "auditor", "technician"],
    },
    {
      name: "Warehouse",
      path: "/warehouse",
      icon: Warehouse,
      roles: ["admin", "auditor", "technician"],
    },
    {
      name: "Pallets",
      path: "/pallets",
      icon: Package,
      roles: ["admin", "auditor", "technician"],
    },
    {
      name: "User Management",
      path: "/users",
      icon: Users,
      roles: ["admin"],
    },
  ];

  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-full w-64 shrink-0 flex-col border-r border-slate-200 bg-white transition-transform duration-300 md:static md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Sidebar Header */}
        <div className="relative flex h-16 items-center gap-3 border-b border-slate-200 px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-lg font-bold text-white">
            W
          </div>

          <div>
            <h2 className="font-bold text-slate-800">Warehouse</h2>
            <p className="text-xs text-slate-500">Management System</p>
          </div>

          {/* Floating Close Button */}
          {isOpen && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sidebar"
              className="absolute -right-12 top-3 z-60 flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-700 shadow-lg transition-colors hover:bg-slate-100 md:hidden"
            >
              <X size={22} />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3 py-5">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Main Menu
          </p>

          {menuItems
            .filter((item) => user && item.roles.includes(user.role))
            .map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-blue-50 text-blue-700"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`
                  }
                >
                  <Icon size={19} />
                  {item.name}
                </NavLink>
              );
            })}
        </nav>
      </aside>
    </>
  );
}
