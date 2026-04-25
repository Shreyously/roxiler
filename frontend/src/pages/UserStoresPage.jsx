import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../api/client';
import FilterSelect from '../components/ui/FilterSelect';
import SearchBar from '../components/ui/SearchBar';
import { TableEmpty, TableLoading } from '../components/ui/TableLoading';

export default function UserStoresPage() {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState({ search: '', sortBy: 'createdAt', sortOrder: 'desc' });
  const [draftRatings, setDraftRatings] = useState({});

  const stores = useQuery({
    queryKey: ['stores', filters],
    queryFn: async () => (await api.get('/stores', { params: filters })).data,
  });

  const submitRating = useMutation({
    mutationFn: ({ storeId, value }) => api.post(`/stores/${storeId}/ratings`, { value }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['stores'] }),
  });

  const updateRating = useMutation({
    mutationFn: ({ storeId, value }) => api.patch(`/stores/${storeId}/ratings`, { value }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['stores'] }),
  });

  const rows = stores.data?.items || [];
  const isSaving = submitRating.isPending || updateRating.isPending;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h1 className="m-0 text-2xl font-bold">Stores</h1>
        <span className="text-sm text-slate-500">Search, rate and update your ratings</span>
      </div>

      <div className="mb-3 grid gap-3 md:grid-cols-[minmax(280px,1.8fr)_minmax(170px,1fr)_minmax(160px,1fr)]">
        <SearchBar
          label="Search Stores"
          placeholder="Search by store name or address"
          value={filters.search}
          onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
        />
        <FilterSelect
          label="Sort By"
          value={filters.sortBy}
          onChange={(e) => setFilters((p) => ({ ...p, sortBy: e.target.value }))}
        >
          <option value="createdAt">Newest</option>
          <option value="name">Name</option>
          <option value="address">Address</option>
        </FilterSelect>
        <FilterSelect
          label="Order"
          value={filters.sortOrder}
          onChange={(e) => setFilters((p) => ({ ...p, sortOrder: e.target.value }))}
        >
          <option value="asc">ASC</option>
          <option value="desc">DESC</option>
        </FilterSelect>
      </div>

      {stores.isLoading ? <TableLoading columns={5} rows={6} /> : null}
      {!stores.isLoading && rows.length === 0 ? (
        <TableEmpty message="No stores found for this search." />
      ) : null}

      {!stores.isLoading ? (
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-700">
                <th className="border-b border-slate-200 px-3 py-2 text-left">Store Name</th>
                <th className="border-b border-slate-200 px-3 py-2 text-left">Address</th>
                <th className="border-b border-slate-200 px-3 py-2 text-left">Overall Rating</th>
                <th className="border-b border-slate-200 px-3 py-2 text-left">Your Rating</th>
                <th className="border-b border-slate-200 px-3 py-2 text-left">Rate</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((store) => {
                const currentDraft = draftRatings[store.id] ?? store.submittedRating ?? 1;
                return (
                  <tr key={store.id} className="hover:bg-slate-50">
                    <td className="border-b border-slate-100 px-3 py-2">{store.name}</td>
                    <td className="border-b border-slate-100 px-3 py-2">{store.address}</td>
                    <td className="border-b border-slate-100 px-3 py-2">{store.overallRating ?? '-'}</td>
                    <td className="border-b border-slate-100 px-3 py-2">{store.submittedRating ?? '-'}</td>
                    <td className="border-b border-slate-100 px-3 py-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={currentDraft}
                          onChange={(e) =>
                            setDraftRatings((prev) => ({
                              ...prev,
                              [store.id]: Number(e.target.value),
                            }))
                          }
                          className="rounded-xl border border-slate-300 bg-white px-2 py-2 text-xs font-semibold text-slate-700 shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
                        >
                          {[1, 2, 3, 4, 5].map((n) => (
                            <option key={n} value={n}>
                              {n}
                            </option>
                          ))}
                        </select>

                        {store.submittedRating == null ? (
                          <button
                            className="rounded-xl bg-brand px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-70"
                            disabled={isSaving}
                            onClick={() => submitRating.mutate({ storeId: store.id, value: currentDraft })}
                          >
                            {isSaving ? 'Saving...' : 'Submit'}
                          </button>
                        ) : (
                          <button
                            className="rounded-xl bg-brand px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-70"
                            disabled={isSaving}
                            onClick={() => updateRating.mutate({ storeId: store.id, value: currentDraft })}
                          >
                            {isSaving ? 'Saving...' : 'Update'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}
