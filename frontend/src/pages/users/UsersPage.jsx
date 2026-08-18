import React, { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { Users, Plus, Edit, Trash2, Shield, User as UserIcon, Mail, RefreshCw } from 'lucide-react';
import { userService } from '../../services/userService';
import { useToast } from '../../hooks/useToast';
import { useAuth } from '../../hooks/useAuth';
import { useDebounce } from '../../hooks/useDebounce';
import { DataTable } from '../../components/ui/DataTable';
import { Pagination } from '../../components/ui/Pagination';
import { SearchInput } from '../../components/ui/SearchInput';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { ConfirmationDialog } from '../../components/ui/ConfirmationDialog';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { formatDate } from '../../utils/formatters';

export function UsersPage() {
  const toast = useToast();
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0, per_page: 10 });
  const [isLoading, setIsLoading] = useState(true);

  // Search & Sort states
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const debouncedSearch = useDebounce(search, 350);

  const loadUsers = useCallback(
    async (page = 1) => {
      setIsLoading(true);
      try {
        const res = await userService.getUsers({
          page,
          per_page: 10,
          search: debouncedSearch,
          sort_by: sortBy,
          sort_order: sortOrder,
        });
        setUsers(res.data || []);
        if (res.meta) setMeta(res.meta);
      } catch {
        toast.error('Failed to load users.');
      } finally {
        setIsLoading(false);
      }
    },
    [debouncedSearch, sortBy, sortOrder, toast]
  );

  useEffect(() => {
    loadUsers(1);
  }, [loadUsers]);

  const handleSort = (key) => {
    if (sortBy === key) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortOrder('asc');
    }
  };

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm();

  const handleOpenCreate = () => {
    reset({ name: '', email: '', password: '', role: 'staff' });
    setIsCreateOpen(true);
  };

  const handleOpenEdit = (user) => {
    setEditingUser(user);
    setValue('name', user.name);
    setValue('email', user.email);
    setValue('role', user.role);
    setValue('password', '');
  };

  const onSubmitUser = async (data) => {
    setIsSubmitting(true);
    try {
      if (editingUser) {
        await userService.updateUser(editingUser.id, data);
        toast.success(`User '${data.name}' updated.`);
        setEditingUser(null);
      } else {
        await userService.createUser(data);
        toast.success(`User '${data.name}' created successfully.`);
        setIsCreateOpen(false);
      }
      loadUsers(meta.current_page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving user.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!deletingUser) return;
    if (deletingUser.id === currentUser?.id) {
      toast.error('You cannot delete your own active account.');
      return;
    }

    setIsSubmitting(true);
    try {
      await userService.deleteUser(deletingUser.id);
      toast.success(`User '${deletingUser.name}' removed.`);
      setDeletingUser(null);
      loadUsers(meta.current_page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'User / Identity',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-xs text-white shrink-0">
            {row.name?.charAt(0) || 'U'}
          </div>
          <div>
            <p className="font-semibold text-white text-xs sm:text-sm">{row.name}</p>
            <p className="text-xs text-slate-400 flex items-center gap-1">
              <Mail className="w-3 h-3 text-slate-500" /> {row.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role & Permissions',
      sortable: true,
      align: 'center',
      render: (row) => <StatusBadge status={row.role} />,
    },
    {
      key: 'created_at',
      header: 'Joined Date',
      sortable: true,
      render: (row) => <span className="text-xs text-slate-400">{formatDate(row.created_at)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={() => handleOpenEdit(row)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/10 transition"
            title="Edit User"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => setDeletingUser(row)}
            disabled={row.id === currentUser?.id}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 disabled:opacity-30 disabled:cursor-not-allowed transition"
            title="Delete User"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-heading">
            User Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Manage system administrators and warehouse staff access roles.
          </p>
        </div>

        <Button variant="primary" icon={Plus} onClick={handleOpenCreate}>
          Create User Account
        </Button>
      </div>

      <div className="glass-panel rounded-2xl p-4 flex items-center justify-between gap-3">
        <div className="w-full sm:w-80">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by name or email..."
          />
        </div>
        <Button
          variant="secondary"
          size="sm"
          icon={RefreshCw}
          onClick={() => {
            setSearch('');
            setSortBy('created_at');
            setSortOrder('desc');
            loadUsers(1);
          }}
        >
          Reset
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={users}
        isLoading={isLoading}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSort={handleSort}
        emptyTitle="No users found"
        emptyDescription="Create user accounts to grant access to the inventory platform."
      />

      <Pagination
        currentPage={meta.current_page}
        lastPage={meta.last_page}
        total={meta.total}
        perPage={meta.per_page}
        onPageChange={(page) => loadUsers(page)}
      />

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isCreateOpen || !!editingUser}
        onClose={() => {
          setIsCreateOpen(false);
          setEditingUser(null);
        }}
        title={editingUser ? 'Edit User Profile' : 'Create User Account'}
        subtitle="Configure credentials and RBAC access roles"
      >
        <form onSubmit={handleSubmit(onSubmitUser)} className="space-y-4">
          <Input
            label="Full Name *"
            placeholder="e.g. Jordan Lee"
            error={errors.name?.message}
            {...register('name', { required: 'Name is required' })}
          />

          <Input
            label="Email Address *"
            type="email"
            placeholder="jordan.l@inventio.com"
            error={errors.email?.message}
            {...register('email', { required: 'Email is required' })}
          />

          <Input
            label={editingUser ? 'New Password (leave blank to keep current)' : 'Password *'}
            type="password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register('password', {
              required: !editingUser ? 'Password is required' : false,
              minLength: { value: 6, message: 'Password must be at least 6 characters' },
            })}
          />

          <Select
            label="System Role *"
            error={errors.role?.message}
            options={[
              { value: 'staff', label: 'Staff (Logistics & Stock In/Out)' },
              { value: 'admin', label: 'Admin (Full Management & System Settings)' },
            ]}
            {...register('role', { required: 'Role is required' })}
          />

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <Button
              variant="secondary"
              type="button"
              onClick={() => {
                setIsCreateOpen(false);
                setEditingUser(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              {editingUser ? 'Save Changes' : 'Create User'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmationDialog
        isOpen={!!deletingUser}
        onClose={() => setDeletingUser(null)}
        onConfirm={handleDeleteUser}
        title="Delete User Account"
        message={`Are you sure you want to remove user '${deletingUser?.name}' (${deletingUser?.email})?`}
        isLoading={isSubmitting}
      />
    </div>
  );
}
