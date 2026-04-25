import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { api } from '../api/client';
import FilterSelect from '../components/ui/FilterSelect';
import { TableEmpty, TableLoading } from '../components/ui/TableLoading';

export default function OwnerDashboardPage() {
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const dashboard = useQuery({
    queryKey: ['owner-dashboard'],
    queryFn: async () => (await api.get('/owner/dashboard')).data,
  });

  const ratings = useQuery({
    queryKey: ['owner-ratings'],
    queryFn: async () => (await api.get('/owner/ratings')).data,
  });

  const sortedRatings = useMemo(() => {
    const rows = [...(ratings.data || [])];
    rows.sort((a, b) => {
      let left;
      let right;
      if (sortBy === 'name') {
        left = a.user.name.toLowerCase();
        right = b.user.name.toLowerCase();
      } else if (sortBy === 'email') {
        left = a.user.email.toLowerCase();
        right = b.user.email.toLowerCase();
      } else if (sortBy === 'value') {
        left = a.value;
        right = b.value;
      } else {
        left = new Date(a.createdAt).getTime();
        right = new Date(b.createdAt).getTime();
      }
      if (left < right) return sortOrder === 'asc' ? -1 : 1;
      if (left > right) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
    return rows;
  }, [ratings.data, sortBy, sortOrder]);

  return (
    <div className="grid gap-4">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h1 className="m-0 text-2xl font-bold">Store Owner Dashboard</h1>
          <span className="text-sm text-slate-500">Live rating overview</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-sm font-semibold text-slate-700">
            Store: {dashboard.data?.storeName ?? '-'}
          </div>
          <div className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-sm font-semibold text-slate-700">
            Average Rating: {dashboard.data?.averageRating ?? '-'}
          </div>
          <div className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-sm font-semibold text-slate-700">
            Total Ratings: {dashboard.data?.totalRatings ?? '-'}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg">
        <h2 className="mb-3 text-xl font-semibold">Users Who Submitted Ratings</h2>
        <div className="mb-3 grid gap-3 sm:grid-cols-2 sm:max-w-md">
          <FilterSelect label="Sort By" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="createdAt">Submitted At</option>
            <option value="name">Name</option>
            <option value="email">Email</option>
            <option value="value">Rating</option>
          </FilterSelect>
          <FilterSelect label="Order" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
            <option value="asc">ASC</option>
            <option value="desc">DESC</option>
          </FilterSelect>
        </div>

        {ratings.isLoading ? <TableLoading columns={5} rows={6} /> : null}
        {!ratings.isLoading && sortedRatings.length === 0 ? (
          <TableEmpty message="No users have rated your store yet." />
        ) : null}

        {!ratings.isLoading ? (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-700">
                  <th className="border-b border-slate-200 px-3 py-2 text-left">Name</th>
                  <th className="border-b border-slate-200 px-3 py-2 text-left">Email</th>
                  <th className="border-b border-slate-200 px-3 py-2 text-left">Address</th>
                  <th className="border-b border-slate-200 px-3 py-2 text-left">Rating</th>
                  <th className="border-b border-slate-200 px-3 py-2 text-left">Submitted At</th>
                </tr>
              </thead>
              <tbody>
                {sortedRatings.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50">
                    <td className="border-b border-slate-100 px-3 py-2">{row.user.name}</td>
                    <td className="border-b border-slate-100 px-3 py-2">{row.user.email}</td>
                    <td className="border-b border-slate-100 px-3 py-2">{row.user.address}</td>
                    <td className="border-b border-slate-100 px-3 py-2">{row.value}</td>
                    <td className="border-b border-slate-100 px-3 py-2">{new Date(row.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </div>
  );
}

