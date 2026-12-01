import { useEffect, useMemo, useState } from "react";
import {
  Package,
  Plus,
  RefreshCw,
  Search,
  Upload,
  Download,
  X,
} from "lucide-react";
import axios from "axios";

import api from "../services/api";
import { useAuth } from "../context/useAuth";

import type {
  Pallet,
  PalletLoadRequest,
  PalletLoadResponse,
  PalletUnloadRequest,
  PalletUnloadResponse,
  WarehouseLocation,
} from "../types";

import type { ChangeEvent, SyntheticEvent } from "react";

interface LoadFormState {
  pallet_number: string;
  barcode: string;
  product_name: string;
  quantity: string;
  destination_location_id: string;
}

const initialFormState: LoadFormState = {
  pallet_number: "",
  barcode: "",
  product_name: "",
  quantity: "1",
  destination_location_id: "",
};

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;

    if (typeof data === "string") return data;

    if (data?.error) {
      return Array.isArray(data.error)
        ? data.error.join(", ")
        : String(data.error);
    }

    if (data?.detail) return String(data.detail);

    if (data && typeof data === "object") {
      return Object.entries(data)
        .map(([field, messages]) => {
          const message = Array.isArray(messages)
            ? messages.join(", ")
            : String(messages);

          return `${field}: ${message}`;
        })
        .join(" | ");
    }

    return error.message || "An unexpected API error occurred.";
  }

  return "Something went wrong. Please try again.";
}

export default function Pallets() {
  const { user } = useAuth();

  const canManagePallets =
    user?.role === "admin" || user?.role === "technician";

  const [pallets, setPallets] = useState<Pallet[]>([]);
  const [locations, setLocations] = useState<WarehouseLocation[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const [error, setError] = useState("");
  const [locationError, setLocationError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [showLoadForm, setShowLoadForm] = useState(false);
  const [formData, setFormData] = useState<LoadFormState>(initialFormState);

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      setLoading(true);
      setError("");
      setLocationError("");

      const [palletResult, locationResult] = await Promise.allSettled([
        api.get<Pallet[]>("pallets/"),
        api.get<WarehouseLocation[]>("warehouse/"),
      ]);

      if (!isMounted) return;

      if (palletResult.status === "fulfilled") {
        setPallets(palletResult.value.data);
      } else {
        setError(getErrorMessage(palletResult.reason));
      }

      if (locationResult.status === "fulfilled") {
        setLocations(locationResult.value.data);
      } else {
        setLocationError(
          "Unable to load warehouse locations. Loading pallets is unavailable.",
        );
      }

      setLoading(false);
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  const availableLocations = useMemo(
    () =>
      locations.filter(
        (location) =>
          location.location_type === "storage" && !location.is_occupied,
      ),
    [locations],
  );

  const filteredPallets = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return pallets;

    return pallets.filter(
      (pallet) =>
        pallet.pallet_number.toLowerCase().includes(search) ||
        pallet.barcode.toLowerCase().includes(search) ||
        pallet.product_name.toLowerCase().includes(search) ||
        pallet.location_code.toLowerCase().includes(search),
    );
  }, [pallets, searchTerm]);

  const handleRefresh = () => {
    setSuccessMessage("");
    setRefreshKey((previous) => previous + 1);
  };

  const handleFormChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleLoadPallet = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!canManagePallets) return;

    setSubmitting(true);
    setError("");
    setSuccessMessage("");

    const payload: PalletLoadRequest = {
      pallet_number: formData.pallet_number.trim(),
      barcode: formData.barcode.trim(),
      product_name: formData.product_name.trim(),
      quantity: Number(formData.quantity),
      destination_location_id: Number(formData.destination_location_id),
    };

    try {
      const response = await api.post<PalletLoadResponse>(
        "pallets/load/",
        payload,
      );

      setSuccessMessage(response.data.message);
      setFormData(initialFormState);
      setShowLoadForm(false);
      setRefreshKey((previous) => previous + 1);
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setSubmitting(false);
    }
  };

  const handleUnloadPallet = async (pallet: Pallet) => {
    if (!canManagePallets) return;

    const confirmed = window.confirm(
      `Are you sure you want to unload pallet ${pallet.pallet_number}?`,
    );

    if (!confirmed) return;

    setError("");
    setSuccessMessage("");
    setSubmitting(true);

    const payload: PalletUnloadRequest = {
      pallet_id: pallet.id,
    };

    try {
      const response = await api.post<PalletUnloadResponse>(
        "pallets/unload/",
        payload,
      );

      setSuccessMessage(response.data.message);
      setRefreshKey((previous) => previous + 1);
    } catch (unloadError) {
      setError(getErrorMessage(unloadError));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="text-center">
          <RefreshCw size={32} className="mx-auto animate-spin text-blue-600" />
          <p className="mt-3 text-sm text-slate-500">
            Loading pallet information...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 pb-4">
      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800 sm:text-2xl">
            Pallet Management
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            View and manage warehouse pallets.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={submitting}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          {canManagePallets && (
            <button
              type="button"
              onClick={() => {
                setError("");
                setSuccessMessage("");
                setShowLoadForm(true);
              }}
              disabled={submitting}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
            >
              <Plus size={17} />
              Load Pallet
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <p>{error}</p>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {successMessage && (
        <div className="flex items-start justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <p>{successMessage}</p>

          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            aria-label="Dismiss success message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Load Pallet Form */}
      {showLoadForm && canManagePallets && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-slate-800">
                Load New Pallet
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Enter pallet information and choose an available location.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowLoadForm(false)}
              aria-label="Close load form"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <X size={20} />
            </button>
          </div>

          {locationError && (
            <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
              {locationError}
            </p>
          )}

          <form onSubmit={handleLoadPallet}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="pallet_number"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Pallet Number
                </label>

                <input
                  id="pallet_number"
                  name="pallet_number"
                  value={formData.pallet_number}
                  onChange={handleFormChange}
                  required
                  maxLength={100}
                  placeholder="Enter pallet number"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="barcode"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Barcode
                </label>

                <input
                  id="barcode"
                  name="barcode"
                  value={formData.barcode}
                  onChange={handleFormChange}
                  required
                  maxLength={100}
                  placeholder="Enter barcode"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="product_name"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Product Name
                </label>

                <input
                  id="product_name"
                  name="product_name"
                  value={formData.product_name}
                  onChange={handleFormChange}
                  required
                  maxLength={255}
                  placeholder="Enter product name"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="quantity"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Quantity
                </label>

                <input
                  id="quantity"
                  name="quantity"
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={handleFormChange}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="destination_location_id"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Destination Storage Location
                </label>

                <select
                  id="destination_location_id"
                  name="destination_location_id"
                  value={formData.destination_location_id}
                  onChange={handleFormChange}
                  required
                  disabled={
                    availableLocations.length === 0 || Boolean(locationError)
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                >
                  <option value="">Select an available location</option>

                  {availableLocations.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.code}
                    </option>
                  ))}
                </select>

                <p className="mt-1.5 text-xs text-slate-500">
                  {locationError
                    ? "Locations could not be loaded."
                    : `${availableLocations.length} available storage locations`}
                </p>
              </div>
            </div>

            {availableLocations.length === 0 && !locationError && (
              <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
                No available storage locations. A pallet cannot be loaded until
                a storage location becomes available.
              </p>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowLoadForm(false)}
                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={
                  submitting ||
                  availableLocations.length === 0 ||
                  Boolean(locationError)
                }
                className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <Upload size={16} />
                )}
                {submitting ? "Loading..." : "Load Pallet"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Pallet Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total Pallets</p>
            <Package size={21} className="text-blue-600" />
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-800">
            {pallets.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Available Storage</p>
            <Download size={21} className="text-emerald-600" />
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-800">
            {availableLocations.length}
          </p>
        </div>
      </div>

      {/* Pallet List */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:p-5">
          <div>
            <h3 className="text-lg font-semibold text-slate-800">
              Pallet Inventory
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {filteredPallets.length} pallet(s) displayed
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search pallets..."
              className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        {pallets.length === 0 ? (
          <div className="px-4 py-12 text-center">
            <Package size={36} className="mx-auto text-slate-300" />

            <p className="mt-3 font-medium text-slate-600">No pallets found</p>

            <p className="mt-1 text-sm text-slate-400">
              {canManagePallets
                ? "Use the Load Pallet button to add a pallet."
                : "There are currently no pallets in the warehouse."}
            </p>
          </div>
        ) : filteredPallets.length === 0 ? (
          <div className="px-4 py-12 text-center text-sm text-slate-500">
            No pallets match your search.
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-212.5 text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Pallet Number</th>
                    <th className="px-5 py-3 font-semibold">Barcode</th>
                    <th className="px-5 py-3 font-semibold">Product</th>
                    <th className="px-5 py-3 font-semibold">Quantity</th>
                    <th className="px-5 py-3 font-semibold">Location</th>
                    {canManagePallets && (
                      <th className="px-5 py-3 text-right font-semibold">
                        Action
                      </th>
                    )}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredPallets.map((pallet) => (
                    <tr
                      key={pallet.id}
                      className="transition-colors hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 font-medium text-slate-800">
                        {pallet.pallet_number}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {pallet.barcode}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {pallet.product_name}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {pallet.quantity}
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                          {pallet.location_code}
                        </span>
                      </td>

                      {canManagePallets && (
                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleUnloadPallet(pallet)}
                            disabled={submitting}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >
                            <Download size={14} />
                            Unload
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile and Tablet Cards */}
            <div className="grid grid-cols-1 gap-3 p-3 md:hidden">
              {filteredPallets.map((pallet) => (
                <div
                  key={pallet.id}
                  className="rounded-lg border border-slate-200 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="break-all font-semibold text-slate-800">
                        {pallet.pallet_number}
                      </p>

                      <p className="mt-1 break-all text-xs text-slate-500">
                        Barcode: {pallet.barcode}
                      </p>
                    </div>

                    <span className="shrink-0 rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                      {pallet.location_code}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
                    <div className="min-w-0">
                      <p className="text-xs text-slate-400">Product</p>
                      <p className="mt-1 wrap-break-words text-sm font-medium text-slate-700">
                        {pallet.product_name}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">Quantity</p>
                      <p className="mt-1 text-sm font-medium text-slate-700">
                        {pallet.quantity}
                      </p>
                    </div>
                  </div>

                  {canManagePallets && (
                    <button
                      type="button"
                      onClick={() => handleUnloadPallet(pallet)}
                      disabled={submitting}
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      <Download size={15} />
                      Unload Pallet
                    </button>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
