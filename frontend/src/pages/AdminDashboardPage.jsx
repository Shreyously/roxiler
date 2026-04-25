import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../api/client';
import PasswordField from '../components/ui/PasswordField';
import FilterSelect from '../components/ui/FilterSelect';
import SearchBar from '../components/ui/SearchBar';
import { TableLoading } from '../components/ui/TableLoading';

const cleanParams = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value !== ''));

function SortHeader({ label, field, sortBy, sortOrder, onChange }) {
  return (
    <button
      className="font-semibold text-brand hover:underline"
      onClick={() => {
        if (sortBy === field) {
          onChange(field, sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
          onChange(field, 'asc');
        }
      }}
    >
      {label} {sortBy === field ? (sortOrder === 'asc' ? '[ASC]' : '[DESC]') : ''}
    </button>
  );
}

const inputClass =
  'w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200';

export default function AdminDashboardPage() {
  const queryClient = useQueryClient();
  const [userFilters, setUserFilters] = useState({
    name: '',
    email: '',
    address: '',
    role: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });
  const [storeFilters, setStoreFilters] = useState({
    name: '',
    email: '',
    address: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    address: '',
    password: '',
    role: 'NORMAL_USER',
  });
  const [storeForm, setStoreForm] = useState({
    name: '',
    email: '',
    address: '',
    ownerId: '',
  });
  const [selectedUser, setSelectedUser] = useState(null);
  const [userFormMsg, setUserFormMsg] = useState({ type: '', text: '' });
  const [storeFormMsg, setStoreFormMsg] = useState({ type: '', text: '' });

  const stats = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: async () => (await api.get('/admin/dashboard')).data,
  });

  const users = useQuery({
    queryKey: ['admin-users', userFilters],
    queryFn: async () => (await api.get('/admin/users', { params: cleanParams(userFilters) })).data,
  });

  const stores = useQuery({
    queryKey: ['admin-stores', storeFilters],
    queryFn: async () => (await api.get('/admin/stores', { params: cleanParams(storeFilters) })).data,
  });

  const userDetail = useQuery({
    queryKey: ['admin-user-detail', selectedUser],
    enabled: !!selectedUser,
    queryFn: async () => (await api.get(`/admin/users/${selectedUser}`)).data,
  });

  const storeOwners = useQuery({
    queryKey: ['admin-store-owners'],
    queryFn: async () =>
      (await api.get('/admin/users', { params: { role: 'STORE_OWNER', limit: 100 } })).data,
  });

  const createUser = useMutation({
    mutationFn: (payload) => api.post('/admin/users', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-store-owners'] });
      setUserForm({ name: '', email: '', address: '', password: '', role: 'NORMAL_USER' });
      setUserFormMsg({ type: 'success', text: 'User created successfully.' });
    },
    onError: (err) =>
      setUserFormMsg({ type: 'error', text: err?.response?.data?.message || 'Failed to create user.' }),
  });

  const createStore = useMutation({
    mutationFn: (payload) => api.post('/admin/stores', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-stores'] });
      setStoreForm({ name: '', email: '', address: '', ownerId: '' });
      setStoreFormMsg({ type: 'success', text: 'Store created successfully.' });
    },
    onError: (err) =>
      setStoreFormMsg({ type: 'error', text: err?.response?.data?.message || 'Failed to create store.' }),
  });

  return (
    <div className="grid gap-4">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h1 className="m-0 text-2xl font-bold">Admin Dashboard</h1>
          <span className="text-sm text-slate-500">Platform operations</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-sm font-semibold text-slate-700">
            Total Users: {stats.data?.totalUsers ?? '-'}
          </div>
          <div className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-sm font-semibold text-slate-700">
            Total Stores: {stats.data?.totalStores ?? '-'}
          </div>
          <div className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-sm font-semibold text-slate-700">
            Total Ratings: {stats.data?.totalRatings ?? '-'}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg">
        <h2 className="mb-3 text-xl font-semibold">Add User</h2>
        <form
          className="grid gap-3 md:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            setUserFormMsg({ type: '', text: '' });
            createUser.mutate(userForm);
          }}
        >
          <input
            className={`${inputClass} md:col-span-2`}
            minLength={20}
            maxLength={60}
            placeholder="Name"
            value={userForm.name}
            onChange={(e) => setUserForm((p) => ({ ...p, name: e.target.value }))}
            required
          />
          <label className="block">
            <span className="mb-1 block text-xs font-semibold tracking-wide text-slate-600">Email</span>
            <input
              className={inputClass}
              type="email"
              placeholder="Email"
              value={userForm.email}
              onChange={(e) => setUserForm((p) => ({ ...p, email: e.target.value }))}
              required
            />
          </label>
          <FilterSelect
            label="Role"
            value={userForm.role}
            onChange={(e) => setUserForm((p) => ({ ...p, role: e.target.value }))}
          >
            <option value="SYSTEM_ADMIN">Admin</option>
            <option value="NORMAL_USER">Normal User</option>
            <option value="STORE_OWNER">Store Owner</option>
          </FilterSelect>
          <textarea
            className={`${inputClass} md:col-span-2`}
            maxLength={400}
            placeholder="Address"
            value={userForm.address}
            onChange={(e) => setUserForm((p) => ({ ...p, address: e.target.value }))}
            required
          />
          <PasswordField
            className="md:col-span-2"
            label="Password"
            minLength={8}
            maxLength={16}
            enforcePolicy
            value={userForm.password}
            onChange={(e) => setUserForm((p) => ({ ...p, password: e.target.value }))}
            required
          />
          {userFormMsg.text ? (
            <p className={`m-0 text-sm md:col-span-2 ${
              userFormMsg.type === 'success' ? 'text-emerald-700' : 'text-red-700'
            }`}>{userFormMsg.text}</p>
          ) : null}
          <button
            className="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-70 md:col-span-2"
            type="submit"
            disabled={createUser.isPending}
          >
            {createUser.isPending ? 'Creating...' : 'Create User'}
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg">
        <h2 className="mb-3 text-xl font-semibold">Add Store</h2>
        <form
          className="grid gap-3 md:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!storeForm.ownerId) {
              setStoreFormMsg({ type: 'error', text: 'Please select a store owner.' });
              return;
            }
            setStoreFormMsg({ type: '', text: '' });
            createStore.mutate(storeForm);
          }}
        >
          <input
            className={inputClass}
            placeholder="Store name"
            value={storeForm.name}
            onChange={(e) => setStoreForm((p) => ({ ...p, name: e.target.value }))}
            required
          />
          <input
            className={inputClass}
            type="email"
            placeholder="Store email"
            value={storeForm.email}
            onChange={(e) => setStoreForm((p) => ({ ...p, email: e.target.value }))}
            required
          />
          <textarea
            className={`${inputClass} md:col-span-2`}
            placeholder="Store address"
            value={storeForm.address}
            onChange={(e) => setStoreForm((p) => ({ ...p, address: e.target.value }))}
            required
          />
          <FilterSelect
            label="Store Owner"
            value={storeForm.ownerId}
            onChange={(e) => setStoreForm((p) => ({ ...p, ownerId: e.target.value }))}
            className="md:col-span-2"
          >
            <option value="">Select store owner...</option>
            {(storeOwners.data?.items || []).map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} — {u.email}
              </option>
            ))}
          </FilterSelect>
          {storeFormMsg.text ? (
            <p className={`m-0 text-sm md:col-span-2 ${
              storeFormMsg.type === 'success' ? 'text-emerald-700' : 'text-red-700'
            }`}>{storeFormMsg.text}</p>
          ) : null}
          <button
            className="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-70 md:col-span-2"
            type="submit"
            disabled={createStore.isPending}
          >
            {createStore.isPending ? 'Creating...' : 'Create Store'}
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg">
        <h2 className="mb-3 text-xl font-semibold">Users</h2>
        <div className="mb-3 grid gap-3 md:grid-cols-4">
          <SearchBar
            label="Search Name"
            placeholder="Filter by user name"
            value={userFilters.name}
            onChange={(e) => setUserFilters((p) => ({ ...p, name: e.target.value }))}
          />
          <SearchBar
            label="Search Email"
            placeholder="Filter by user email"
            value={userFilters.email}
            onChange={(e) => setUserFilters((p) => ({ ...p, email: e.target.value }))}
          />
          <SearchBar
            label="Search Address"
            placeholder="Filter by user address"
            value={userFilters.address}
            onChange={(e) => setUserFilters((p) => ({ ...p, address: e.target.value }))}
          />
          <FilterSelect
            label="Role"
            value={userFilters.role}
            onChange={(e) => setUserFilters((p) => ({ ...p, role: e.target.value }))}
          >
            <option value="">All roles</option>
            <option value="SYSTEM_ADMIN">Admin</option>
            <option value="NORMAL_USER">Normal User</option>
            <option value="STORE_OWNER">Store Owner</option>
          </FilterSelect>
        </div>
        {users.isLoading ? <TableLoading columns={5} rows={6} /> : null}
        {!users.isLoading ? (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-700">
                  <th className="border-b border-slate-200 px-3 py-2 text-left">
                    <SortHeader
                      label="Name"
                      field="name"
                      sortBy={userFilters.sortBy}
                      sortOrder={userFilters.sortOrder}
                      onChange={(sortBy, sortOrder) => setUserFilters((p) => ({ ...p, sortBy, sortOrder }))}
                    />
                  </th>
                  <th className="border-b border-slate-200 px-3 py-2 text-left">
                    <SortHeader
                      label="Email"
                      field="email"
                      sortBy={userFilters.sortBy}
                      sortOrder={userFilters.sortOrder}
                      onChange={(sortBy, sortOrder) => setUserFilters((p) => ({ ...p, sortBy, sortOrder }))}
                    />
                  </th>
                  <th className="border-b border-slate-200 px-3 py-2 text-left">
                    <SortHeader
                      label="Address"
                      field="address"
                      sortBy={userFilters.sortBy}
                      sortOrder={userFilters.sortOrder}
                      onChange={(sortBy, sortOrder) => setUserFilters((p) => ({ ...p, sortBy, sortOrder }))}
                    />
                  </th>
                  <th className="border-b border-slate-200 px-3 py-2 text-left">
                    <SortHeader
                      label="Role"
                      field="role"
                      sortBy={userFilters.sortBy}
                      sortOrder={userFilters.sortOrder}
                      onChange={(sortBy, sortOrder) => setUserFilters((p) => ({ ...p, sortBy, sortOrder }))}
                    />
                  </th>
                  <th className="border-b border-slate-200 px-3 py-2 text-left">Action</th>
                </tr>
              </thead>
              <tbody>
                {(users.data?.items || []).map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="border-b border-slate-100 px-3 py-2">{u.name}</td>
                    <td className="border-b border-slate-100 px-3 py-2">{u.email}</td>
                    <td className="border-b border-slate-100 px-3 py-2">{u.address}</td>
                    <td className="border-b border-slate-100 px-3 py-2">{u.role}</td>
                    <td className="border-b border-slate-100 px-3 py-2">
                      <button
                        className="rounded-xl border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand transition hover:bg-blue-50"
                        onClick={() => setSelectedUser(u.id)}
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg">
        <h2 className="mb-3 text-xl font-semibold">Stores</h2>
        <div className="mb-3 grid grid-cols-[1fr_1fr_1fr_minmax(120px,0.7fr)_minmax(100px,0.6fr)] gap-3">
          <SearchBar
            label="Search Name"
            placeholder="Filter by store name"
            value={storeFilters.name}
            onChange={(e) => setStoreFilters((p) => ({ ...p, name: e.target.value }))}
          />
          <SearchBar
            label="Search Email"
            placeholder="Filter by store email"
            value={storeFilters.email}
            onChange={(e) => setStoreFilters((p) => ({ ...p, email: e.target.value }))}
          />
          <SearchBar
            label="Search Address"
            placeholder="Filter by store address"
            value={storeFilters.address}
            onChange={(e) => setStoreFilters((p) => ({ ...p, address: e.target.value }))}
          />
          <FilterSelect
            label="Sort By"
            value={storeFilters.sortBy}
            onChange={(e) => setStoreFilters((p) => ({ ...p, sortBy: e.target.value }))}
          >
            <option value="createdAt">Newest</option>
            <option value="name">Name</option>
            <option value="email">Email</option>
            <option value="address">Address</option>
          </FilterSelect>
          <FilterSelect
            label="Order"
            value={storeFilters.sortOrder}
            onChange={(e) => setStoreFilters((p) => ({ ...p, sortOrder: e.target.value }))}
          >
            <option value="asc">ASC</option>
            <option value="desc">DESC</option>
          </FilterSelect>
        </div>

        {stores.isLoading ? <TableLoading columns={4} rows={6} /> : null}
        {!stores.isLoading ? (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-700">
                  <th className="border-b border-slate-200 px-3 py-2 text-left">Name</th>
                  <th className="border-b border-slate-200 px-3 py-2 text-left">Email</th>
                  <th className="border-b border-slate-200 px-3 py-2 text-left">Address</th>
                  <th className="border-b border-slate-200 px-3 py-2 text-left">Rating</th>
                </tr>
              </thead>
              <tbody>
                {(stores.data?.items || []).map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="border-b border-slate-100 px-3 py-2">{s.name}</td>
                    <td className="border-b border-slate-100 px-3 py-2">{s.email}</td>
                    <td className="border-b border-slate-100 px-3 py-2">{s.address}</td>
                    <td className="border-b border-slate-100 px-3 py-2">{s.rating ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>

      {selectedUser && userDetail.data ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg">
          <h2 className="mb-2 text-xl font-semibold">User Detail</h2>
          <p className="mb-1 text-sm text-slate-600">Name: {userDetail.data.name}</p>
          <p className="mb-1 text-sm text-slate-600">Email: {userDetail.data.email}</p>
          <p className="mb-1 text-sm text-slate-600">Address: {userDetail.data.address}</p>
          <p className="mb-1 text-sm text-slate-600">Role: {userDetail.data.role}</p>
          {userDetail.data.role === 'STORE_OWNER' ? (
            <p className="mb-0 text-sm text-slate-600">Store Rating: {userDetail.data.storeRating ?? '-'}</p>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
