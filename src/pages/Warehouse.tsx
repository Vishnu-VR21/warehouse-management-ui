import { useEffect, useState } from "react";
import {
  Activity,
  BatteryCharging,
  MapPin,
  Package,
  RefreshCw,
  Warehouse as WarehouseIcon,
} from "lucide-react";

import api from "../services/api";
import WarehouseGrid from "../components/WarehouseGrid";

import type { WarehouseLocation, Shuttle } from "../types";

export default function Warehouse() {
  const [locations, setLocations] = useState<WarehouseLocation[]>([]);
  const [shuttle, setShuttle] = useState<Shuttle | null>(null);
  const [selectedLocation, setSelectedLocation] =
    useState<WarehouseLocation | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [shuttleError, setShuttleError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchWarehouseData = async () => {
      setLoading(true);
      setError("");
      setShuttleError("");

      const [locationsResult, shuttleResult] = await Promise.allSettled([
        api.get<WarehouseLocation[]>("warehouse/"),
        api.get<Shuttle>("warehouse/shuttle/"),
      ]);

      if (!isMounted) return;

      if (locationsResult.status === "fulfilled") {
        const warehouseLocations = locationsResult.value.data;

        setLocations(warehouseLocations);

        setSelectedLocation((previous) => {
          if (!previous) return null;

          return (
            warehouseLocations.find(
              (location) => location.id === previous.id,
            ) ?? null
          );
        });
      } else {
        setError("Unable to load warehouse locations. Please try again.");
      }

      if (shuttleResult.status === "fulfilled") {
        setShuttle(shuttleResult.value.data);
      } else {
        setShuttle(null);
        setShuttleError("Unable to load shuttle information.");
      }

      setLoading(false);
    };

    fetchWarehouseData();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  const handleRefresh = () => {
    setRefreshKey((previous) => previous + 1);
  };

  const occupiedLocations = locations.filter(
    (location) => location.location_type === "storage" && location.is_occupied,
  ).length;

  const availableLocations = locations.filter(
    (location) => location.location_type === "storage" && !location.is_occupied,
  ).length;

  const totalStorageLocations = occupiedLocations + availableLocations;

  const occupancyPercentage =
    totalStorageLocations > 0
      ? Math.round((occupiedLocations / totalStorageLocations) * 100)
      : 0;

  const getShuttleStatusStyle = (status: Shuttle["status"]) => {
    switch (status) {
      case "idle":
        return "bg-emerald-100 text-emerald-700";

      case "moving":
        return "bg-blue-100 text-blue-700";

      case "loading":
      case "unloading":
        return "bg-amber-100 text-amber-700";

      case "maintenance":
        return "bg-orange-100 text-orange-700";

      case "error":
        return "bg-red-100 text-red-700";

      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="text-center">
          <RefreshCw size={32} className="mx-auto animate-spin text-blue-600" />
          <p className="mt-3 text-sm text-slate-500">
            Loading warehouse information...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 text-center">
        <p className="text-sm font-medium text-red-600">{error}</p>

        <button
          type="button"
          onClick={handleRefresh}
          className="mt-4 flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          <RefreshCw size={16} />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 pb-4">
      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800 sm:text-2xl">
            Warehouse Overview
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Monitor storage locations and shuttle information.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          className="flex w-fit items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm transition-colors hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Warehouse Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total Storage Locations</p>

            <WarehouseIcon size={21} className="text-blue-600" />
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-800">
            {totalStorageLocations}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Occupied Locations</p>

            <Package size={21} className="text-red-500" />
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-800">
            {occupiedLocations}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Available Locations</p>

            <MapPin size={21} className="text-emerald-600" />
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-800">
            {availableLocations}
          </p>
        </div>
      </div>

      {/* Warehouse Grid and Selected Location */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 xl:col-span-2">
          <div className="mb-5">
            <h3 className="text-lg font-semibold text-slate-800">
              Warehouse Layout
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Select a location to view its details.
            </p>
          </div>

          {locations.length > 0 ? (
            <WarehouseGrid
              locations={locations}
              selectedLocationId={selectedLocation?.id ?? null}
              onSelectLocation={setSelectedLocation}
            />
          ) : (
            <p className="py-10 text-center text-sm text-slate-500">
              No warehouse locations found.
            </p>
          )}

          {/* Occupancy Progress */}
          <div className="mt-6 border-t border-slate-100 pt-5">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600">
                Storage Occupancy
              </span>

              <span className="text-sm font-semibold text-slate-800">
                {occupancyPercentage}%
              </span>
            </div>

            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-300"
                style={{ width: `${occupancyPercentage}%` }}
              />
            </div>

            <p className="mt-2 text-xs text-slate-500">
              {occupiedLocations} of {totalStorageLocations} storage locations
              occupied
            </p>
          </div>
        </div>

        {/* Selected Location Details */}
        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <h3 className="text-lg font-semibold text-slate-800">
            Location Details
          </h3>

          {selectedLocation ? (
            <div className="mt-5 space-y-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Location
                </p>

                <p className="mt-1 text-2xl font-bold text-slate-800">
                  {selectedLocation.code}
                </p>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Location Type
                </p>

                <p className="mt-1 text-sm font-medium capitalize text-slate-700">
                  {selectedLocation.location_type === "transfer"
                    ? "Transfer Point"
                    : "Storage Location"}
                </p>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Status
                </p>

                <span
                  className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                    selectedLocation.location_type === "transfer"
                      ? "bg-purple-100 text-purple-700"
                      : selectedLocation.is_occupied
                        ? "bg-red-100 text-red-700"
                        : "bg-emerald-100 text-emerald-700"
                  }`}
                >
                  {selectedLocation.location_type === "transfer"
                    ? "Transfer Point"
                    : selectedLocation.is_occupied
                      ? "Occupied"
                      : "Available"}
                </span>
              </div>

              {selectedLocation.pallet && (
                <div className="space-y-3 border-t border-slate-100 pt-4">
                  <h4 className="text-sm font-semibold text-slate-800">
                    Pallet Information
                  </h4>

                  <div>
                    <p className="text-xs text-slate-400">Pallet Number</p>

                    <p className="mt-1 break-all text-sm font-medium text-slate-700">
                      {selectedLocation.pallet.pallet_number}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Barcode</p>

                    <p className="mt-1 break-all text-sm font-medium text-slate-700">
                      {selectedLocation.pallet.barcode}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Product Name</p>

                    <p className="mt-1 wrap-break-words text-sm font-medium text-slate-700">
                      {selectedLocation.pallet.product_name}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Quantity</p>

                    <p className="mt-1 text-sm font-medium text-slate-700">
                      {selectedLocation.pallet.quantity}
                    </p>
                  </div>
                </div>
              )}

              {!selectedLocation.pallet &&
                selectedLocation.location_type === "storage" && (
                  <p className="border-t border-slate-100 pt-4 text-sm text-slate-500">
                    This storage location is currently empty.
                  </p>
                )}

              {selectedLocation.location_type === "transfer" && (
                <p className="border-t border-slate-100 pt-4 text-sm text-purple-700">
                  A1 is the warehouse transfer point.
                </p>
              )}
            </div>
          ) : (
            <div className="flex min-h-52 flex-col items-center justify-center text-center">
              <MapPin size={30} className="text-slate-300" />

              <p className="mt-3 text-sm font-medium text-slate-600">
                No location selected
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Select a warehouse location to view its information.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Shuttle Information */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <Activity size={22} />
          </div>

          <div>
            <h3 className="text-lg font-semibold text-slate-800">
              Shuttle Information
            </h3>

            <p className="text-sm text-slate-500">
              Current shuttle status and battery level
            </p>
          </div>
        </div>

        {shuttle ? (
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Shuttle ID
              </p>

              <p className="mt-2 text-base font-semibold text-slate-800">
                {shuttle.shuttle_id}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Current Status
              </p>

              <span
                className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${getShuttleStatusStyle(
                  shuttle.status,
                )}`}
              >
                {shuttle.status}
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <BatteryCharging size={18} className="text-emerald-600" />

                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Battery Level
                </p>
              </div>

              <p className="mt-2 text-base font-semibold text-slate-800">
                {shuttle.battery_level}%
              </p>

              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all ${
                    shuttle.battery_level <= 20
                      ? "bg-red-500"
                      : shuttle.battery_level <= 50
                        ? "bg-amber-500"
                        : "bg-emerald-500"
                  }`}
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, shuttle.battery_level),
                    )}%`,
                  }}
                />
              </div>
            </div>
          </div>
        ) : (
          <p className="mt-5 text-sm text-slate-500">
            {shuttleError || "Shuttle information is unavailable."}
          </p>
        )}
      </div>
    </div>
  );
}
