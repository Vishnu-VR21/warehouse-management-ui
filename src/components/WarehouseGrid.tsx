import type { WarehouseLocation } from "../types";

interface WarehouseGridProps {
  locations: WarehouseLocation[];
  selectedLocationId: number | null;
  onSelectLocation: (location: WarehouseLocation) => void;
}

export default function WarehouseGrid({
  locations,
  selectedLocationId,
  onSelectLocation,
}: WarehouseGridProps) {
  const sortedLocations = [...locations].sort((a, b) => {
    if (a.row_number !== b.row_number) {
      return a.row_number - b.row_number;
    }

    return a.column_letter.localeCompare(b.column_letter);
  });

  const getLocationStyle = (location: WarehouseLocation) => {
    if (location.location_type === "transfer") {
      return "border-purple-300 bg-purple-50 text-purple-700 hover:bg-purple-100";
    }

    if (location.is_occupied) {
      return "border-red-200 bg-red-50 text-red-700 hover:bg-red-100";
    }

    return "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100";
  };

  return (
    <div className="w-full">
      <div className="mb-4 flex flex-wrap items-center gap-4 text-xs sm:text-sm">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded bg-emerald-400" />
          Available
        </div>

        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded bg-red-400" />
          Occupied
        </div>

        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded bg-purple-400" />
          Transfer Point
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2 sm:gap-3">
        {sortedLocations.map((location) => {
          const isSelected = selectedLocationId === location.id;

          return (
            <button
              key={location.id}
              type="button"
              onClick={() => onSelectLocation(location)}
              aria-label={`Location ${location.code}, ${
                location.location_type === "transfer"
                  ? "transfer point"
                  : location.is_occupied
                    ? "occupied"
                    : "available"
              }`}
              aria-pressed={isSelected}
              className={`flex aspect-square min-w-0 flex-col items-center justify-center rounded-lg border-2 p-1 transition-all sm:rounded-xl sm:p-2 ${getLocationStyle(
                location,
              )} ${isSelected ? "ring-2 ring-blue-600 ring-offset-2" : ""}`}
            >
              <span className="text-xs font-bold sm:text-base">
                {location.code}
              </span>

              <span className="mt-1 text-[9px] font-medium sm:text-xs">
                {location.location_type === "transfer"
                  ? "Transfer"
                  : location.is_occupied
                    ? "Occupied"
                    : "Available"}
              </span>

              {location.location_type === "storage" && location.is_occupied && (
                <span className="mt-1 hidden max-w-full truncate text-[10px] sm:block">
                  {location.pallet?.pallet_number ?? "Pallet"}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
