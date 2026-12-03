
"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import { useRouter } from "next/navigation";

import {
  Search,
  FilterX,
} from "lucide-react";

type RequestFiltersProps = {
  initialQuery: string;
  initialStatus: string;
  initialPriority: string;
};

export function RequestFilters({
  initialQuery,
  initialStatus,
  initialPriority,
}: RequestFiltersProps) {
  const router = useRouter();

  const [query, setQuery] = useState(initialQuery);

  const [status, setStatus] = useState(
    initialStatus
  );

  const [priority, setPriority] = useState(
    initialPriority
  );

  const searchTimer = useRef<
    ReturnType<typeof setTimeout> | null
  >(null);

  // Sync nilai saat navigasi URL berubah
  useEffect(() => {
    setQuery(initialQuery);
    setStatus(initialStatus);
    setPriority(initialPriority);
  }, [
    initialQuery,
    initialStatus,
    initialPriority,
  ]);

  // Cleanup debounce timer
  useEffect(() => {
    return () => {
      if (searchTimer.current !== null) {
        clearTimeout(searchTimer.current);
      }
    };
  }, []);

  function clearSearchTimer() {
    if (searchTimer.current !== null) {
      clearTimeout(searchTimer.current);
      searchTimer.current = null;
    }
  }

  function applyFilters(
    nextQuery: string,
    nextStatus: string,
    nextPriority: string
  ) {
    const params = new URLSearchParams();

    const cleanQuery = nextQuery.trim();

    if (cleanQuery) {
      params.set("q", cleanQuery);
    }

    if (nextStatus !== "all") {
      params.set("status", nextStatus);
    }

    if (nextPriority !== "all") {
      params.set("priority", nextPriority);
    }

    const queryString = params.toString();

    router.replace(
      queryString
        ? `/requests?${queryString}`
        : "/requests",
      { scroll: false }
    );
  }

  function handleSearch(value: string) {
    setQuery(value);

    clearSearchTimer();

    searchTimer.current = setTimeout(() => {
      applyFilters(value, status, priority);
    }, 350);
  }

  function handleStatus(value: string) {
    clearSearchTimer();

    setStatus(value);

    applyFilters(
      query,
      value,
      priority
    );
  }

  function handlePriority(value: string) {
    clearSearchTimer();

    setPriority(value);

    applyFilters(
      query,
      status,
      value
    );
  }

  function handleReset() {
    clearSearchTimer();

    setQuery("");
    setStatus("all");
    setPriority("all");

    router.replace("/requests", {
      scroll: false,
    });
  }

  const hasActiveFilters =
    query.trim() !== "" ||
    status !== "all" ||
    priority !== "all";

  return (
    <div className="request-filter-toolbar">
      {/* SEARCH */}
      <label
        className="request-filter-search"
        aria-label="Cari permintaan aset"
      >
        <Search size={18} />

        <input
          type="search"
          value={query}
          onChange={(event) =>
            handleSearch(event.target.value)
          }
          placeholder="Cari nomor, pemohon, aset, atau justifikasi..."
        />
      </label>

      {/* STATUS FILTER */}
      <label className="request-filter-group">
        <span>Status</span>

        <select
          value={status}
          onChange={(event) =>
            handleStatus(event.target.value)
          }
        >
          <option value="all">
            Semua Status
          </option>

          <option value="submitted">
            Submitted
          </option>

          <option value="approved">
            Approved
          </option>

          <option value="rejected">
            Rejected
          </option>

          <option value="fulfilled">
            Fulfilled
          </option>
        </select>
      </label>

      {/* PRIORITY FILTER */}
      <label className="request-filter-group">
        <span>Prioritas</span>

        <select
          value={priority}
          onChange={(event) =>
            handlePriority(event.target.value)
          }
        >
          <option value="all">
            Semua Prioritas
          </option>

          <option value="low">
            Low
          </option>

          <option value="medium">
            Medium
          </option>

          <option value="high">
            High
          </option>

          <option value="critical">
            Critical
          </option>
        </select>
      </label>

      {/* RESET FILTER */}
      <button
        type="button"
        className="request-filter-reset"
        onClick={handleReset}
        disabled={!hasActiveFilters}
        title="Reset filter"
        aria-label="Reset semua filter"
      >
        <FilterX size={19} />
      </button>
    </div>
  );
}
