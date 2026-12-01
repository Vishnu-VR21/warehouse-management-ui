import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import api from "../services/api";
import { useAuth } from "../context/useAuth";

import type {
  DashboardSummary,
  DailyWarehouseSnapshot,
  WarehouseLocation,
  Shuttle,
} from "../types";

interface HistoryResponse {
  total_days: number;
  history: DailyWarehouseSnapshot[];
}

export default function Dashboard() {
  const { user } = useAuth();

  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [history, setHistory] = useState<DailyWarehouseSnapshot[]>([]);
  const [shuttle, setShuttle] = useState<Shuttle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const canViewHistory = user?.role === "admin" || user?.role === "auditor";

  useEffect(() => {
    let isMounted = true;

    const fetchDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const [warehouseResponse, shuttleResponse] = await Promise.all([
          api.get<WarehouseLocation[]>("warehouse/"),
          api.get<Shuttle>("warehouse/shuttle/"),
        ]);

        if (!isMounted) return;

        const locations = warehouseResponse.data;

        const storageLocations = locations.filter(
          (location) => location.location_type === "storage",
        );

        const occupied = storageLocations.filter(
          (location) => location.is_occupied,
        ).length;

        const total = storageLocations.length;

        setSummary({
          total_locations: total,
          occupied_locations: occupied,
          free_locations: total - occupied,
          occupancy_percentage:
            total > 0 ? Number(((occupied / total) * 100).toFixed(2)) : 0,
        });

        setShuttle(shuttleResponse.data);

        if (canViewHistory) {
          const [summaryResponse, historyResponse] = await Promise.all([
            api.get<DashboardSummary>("dashboard/"),
            api.get<HistoryResponse>("dashboard/history/"),
          ]);

          if (!isMounted) return;

          setSummary(summaryResponse.data);
          setHistory(historyResponse.data.history);
        }
      } catch {
        if (isMounted) {
          setError(
            "Unable to load dashboard information. Please check your backend connection.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDashboard();

    return () => {
      isMounted = false;
    };
  }, [canViewHistory]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-slate-600">Loading dashboard...</p>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="w-full rounded-lg border border-red-200 bg-red-50 p-4 sm:p-5">
        <p className="text-sm text-red-600">
          {error || "Dashboard information is unavailable."}
        </p>
      </div>
    );
  }

  const stats = [
    {
      title: "Total Locations",
      value: summary.total_locations,
      description: "Available storage locations",
      color: "text-blue-600",
      background: "bg-blue-50",
    },
    {
      title: "Occupied Locations",
      value: summary.occupied_locations,
      description: "Locations currently in use",
      color: "text-orange-600",
      background: "bg-orange-50",
    },
    {
      title: "Free Locations",
      value: summary.free_locations,
      description: "Locations available for storage",
      color: "text-green-600",
      background: "bg-green-50",
    },
    {
      title: "Occupancy",
      value: `${summary.occupancy_percentage}%`,
      description: "Current warehouse utilization",
      color: "text-purple-600",
      background: "bg-purple-50",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 pb-4 sm:space-y-6">
      {/* Dashboard Heading */}
      <section>
        <h2 className="text-xl font-bold text-slate-800 sm:text-2xl">
          Warehouse Overview
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Monitor warehouse capacity, occupancy and shuttle status.
        </p>
      </section>

      {/* Statistics Cards */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
          >
            <div className={`inline-flex rounded-lg p-3 ${stat.background}`}>
              <span className={`text-xl font-bold ${stat.color}`}>
                {stat.title === "Occupancy" ? "%" : stat.value}
              </span>
            </div>

            <p className="mt-4 text-sm font-medium text-slate-500">
              {stat.title}
            </p>

            <p className="mt-1 text-2xl font-bold text-slate-800">
              {stat.value}
            </p>

            <p className="mt-1 text-xs text-slate-400">{stat.description}</p>
          </div>
        ))}
      </section>

      {/* Occupancy and Shuttle */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6">
        {/* Occupancy */}
        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:col-span-2">
          <h2 className="text-base font-semibold text-slate-800 sm:text-lg">
            Warehouse Occupancy
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Current storage utilization
          </p>

          <div className="mt-6 h-4 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-500"
              style={{
                width: `${summary.occupancy_percentage}%`,
              }}
            />
          </div>

          <div className="mt-3 flex flex-wrap justify-between gap-2 text-sm text-slate-500">
            <span>{summary.occupied_locations} occupied</span>
            <span>{summary.free_locations} free</span>
          </div>
        </div>

        {/* Shuttle Status */}
        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <h2 className="text-base font-semibold text-slate-800 sm:text-lg">
            Shuttle Status
          </h2>

          {shuttle ? (
            <>
              <p className="mt-4 text-sm text-slate-500">Shuttle ID</p>

              <p className="erap-break-words text-lg font-semibold text-slate-800">
                {shuttle.shuttle_id}
              </p>

              <p className="mt-4 text-sm text-slate-500">Current Status</p>

              <span className="mt-2 inline-block rounded-full bg-green-50 px-3 py-1 text-sm font-medium capitalize text-green-700">
                {shuttle.status}
              </span>

              <p className="mt-4 text-sm text-slate-500">Battery Level</p>

              <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-green-500 transition-all"
                  style={{
                    width: `${shuttle.battery_level}%`,
                  }}
                />
              </div>

              <p className="mt-2 text-right text-sm font-semibold text-slate-700">
                {shuttle.battery_level}%
              </p>
            </>
          ) : (
            <p className="mt-4 text-sm text-slate-500">
              Shuttle information unavailable.
            </p>
          )}
        </div>
      </section>

      {/* Seven-Day History */}
      {canViewHistory && (
        <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <h2 className="text-base font-semibold text-slate-800 sm:text-lg">
            7-Day Occupancy History
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Daily warehouse storage utilization
          </p>

          <div className="mt-6 h-64 min-w-0 w-full sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={history}
                margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" />

                <XAxis
                  dataKey="snapshot_date"
                  tickFormatter={(value: string) =>
                    new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                    })
                  }
                  tick={{ fontSize: 11 }}
                />

                <YAxis
                  domain={[0, 24]}
                  allowDecimals={false}
                  width={35}
                  tick={{ fontSize: 11 }}
                />

                <Tooltip
                  labelFormatter={(value) =>
                    new Date(`${value}T00:00:00`).toLocaleDateString("en-IN")
                  }
                />

                <Area
                  type="monotone"
                  dataKey="occupied_locations"
                  name="Occupied Locations"
                  stroke="#2563eb"
                  fill="#93c5fd"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* Quick Navigation */}
      <section className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Link
          to="/warehouse"
          className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          View Warehouse
        </Link>

        <Link
          to="/pallets"
          className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
        >
          View Pallets
        </Link>

        {user?.role === "admin" && (
          <Link
            to="/users"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Manage Users
          </Link>
        )}
      </section>
    </div>
  );
}
