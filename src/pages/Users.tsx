import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent, SyntheticEvent } from "react";
import {
  Search,
  Plus,
  Pencil,
  UserX,
  UserCheck,
  KeyRound,
  X,
  Users as UsersIcon,
  ShieldCheck,
  HardHat,
  Eye,
  LoaderCircle,
} from "lucide-react";
import axios from "axios";

import api from "../services/api";
import { useAuth } from "../context/useAuth";
import type {
  User,
  UserRole,
  CreateUserRequest,
  UpdateUserRequest,
} from "../types";

type UserFormData = {
  username: string;
  email: string;
  password: string;
  role: "auditor" | "technician";
};

type EditFormData = {
  email: string;
  first_name: string;
  last_name: string;
  role: "auditor" | "technician";
};

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;

    if (data?.detail) {
      return data.detail;
    }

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

    return error.message;
  }

  return "Something went wrong. Please try again.";
}

function getRoleLabel(role: UserRole) {
  switch (role) {
    case "admin":
      return "Administrator";
    case "auditor":
      return "Auditor";
    case "technician":
      return "Technician";
  }
}

export default function Users() {
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [modal, setModal] = useState<"create" | "edit" | "password" | null>(
    null,
  );

  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const [createForm, setCreateForm] = useState<UserFormData>({
    username: "",
    email: "",
    password: "",
    role: "technician",
  });

  const [editForm, setEditForm] = useState<EditFormData>({
    email: "",
    first_name: "",
    last_name: "",
    role: "technician",
  });

  const [newPassword, setNewPassword] = useState("");

  // Fetch users
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get<User[]>("auth/users/");

      setUsers(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchUsers();
  }, []);

  // Filter users
  const filteredUsers = useMemo(() => {
    return users.filter((item) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        item.username.toLowerCase().includes(searchValue) ||
        item.email.toLowerCase().includes(searchValue) ||
        item.first_name.toLowerCase().includes(searchValue) ||
        item.last_name.toLowerCase().includes(searchValue);

      const matchesRole = roleFilter === "all" || item.role === roleFilter;

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && item.is_active) ||
        (statusFilter === "inactive" && !item.is_active);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const activeCount = users.filter((item) => item.is_active).length;
  const inactiveCount = users.length - activeCount;

  // Open create modal
  const openCreateModal = () => {
    setCreateForm({
      username: "",
      email: "",
      password: "",
      role: "technician",
    });

    setError("");
    setMessage("");
    setModal("create");
  };

  // Create user
  const handleCreateUser = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      const payload: CreateUserRequest = {
        username: createForm.username.trim(),
        email: createForm.email.trim(),
        password: createForm.password,
        role: createForm.role,
      };

      await api.post("auth/users/", payload);

      setModal(null);
      setMessage("User created successfully.");

      await fetchUsers();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  // Open edit modal
  const openEditModal = (item: User) => {
    setSelectedUser(item);

    setEditForm({
      email: item.email,
      first_name: item.first_name,
      last_name: item.last_name,
      role: item.role === "admin" ? "technician" : item.role,
    });

    setError("");
    setMessage("");
    setModal("edit");
  };

  // Update user
  const handleUpdateUser = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedUser) return;

    try {
      setSaving(true);
      setError("");

      const payload: UpdateUserRequest = {
        email: editForm.email.trim(),
        first_name: editForm.first_name.trim(),
        last_name: editForm.last_name.trim(),
        role: editForm.role,
      };

      await api.patch(`auth/users/${selectedUser.id}/`, payload);

      setModal(null);
      setMessage("User updated successfully.");

      await fetchUsers();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  // Activate / deactivate user
  const handleToggleStatus = async (item: User) => {
    if (item.id === currentUser?.id && item.is_active) {
      setError("You cannot deactivate your own account.");
      return;
    }

    const action = item.is_active ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${item.username}?`,
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await api.patch(`auth/users/${item.id}/`, {
        is_active: !item.is_active,
      });

      setMessage(
        `${item.username} ${item.is_active ? "deactivated" : "activated"} successfully.`,
      );

      await fetchUsers();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  // Open password modal
  const openPasswordModal = (item: User) => {
    setSelectedUser(item);
    setNewPassword("");
    setError("");
    setMessage("");
    setModal("password");
  };

  // Reset password
  const handlePasswordReset = async (
    event: SyntheticEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!selectedUser) return;

    try {
      setSaving(true);
      setError("");

      await api.post(`auth/users/${selectedUser.id}/reset-password/`, {
        new_password: newPassword,
      });

      setModal(null);
      setMessage(`Password reset successfully for ${selectedUser.username}.`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const closeModal = () => {
    if (saving) return;

    setModal(null);
    setSelectedUser(null);
    setError("");
  };

  const handleCreateChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;

    setCreateForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleEditChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;

    setEditForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

  const roleIcon = (role: UserRole) => {
    if (role === "admin") return ShieldCheck;
    if (role === "auditor") return Eye;
    return HardHat;
  };

  if (loading) {
    return (
      <div className="flex min-h-80 items-center justify-center">
        <LoaderCircle className="animate-spin text-blue-600" size={30} />
        <span className="ml-3 text-sm text-slate-500">Loading users...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">User Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage user accounts, roles and access permissions.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Add User
        </button>
      </div>

      {/* Notifications */}
      {message && (
        <div className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {message}
          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label="Dismiss message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {error && !modal && (
        <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total Users</p>
            <UsersIcon className="text-blue-600" size={21} />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-800">
            {users.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Active Users</p>
            <UserCheck className="text-green-600" size={21} />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-800">
            {activeCount}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Inactive Users</p>
            <UserX className="text-red-600" size={21} />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-800">
            {inactiveCount}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            placeholder="Search username, name or email..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className={`${inputClass} pl-10`}
          />
        </div>

        <select
          value={roleFilter}
          onChange={(event) => setRoleFilter(event.target.value)}
          className={inputClass + " lg:w-48"}
        >
          <option value="all">All Roles</option>
          <option value="admin">Administrator</option>
          <option value="auditor">Auditor</option>
          <option value="technician">Technician</option>
        </select>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className={inputClass + " lg:w-44"}
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-187.5 text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4">User</th>
                <th className="px-5 py-4">Email</th>
                <th className="px-5 py-4">Role</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((item) => {
                const Icon = roleIcon(item.role);

                return (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <div className="font-semibold text-slate-800">
                        {item.username}
                      </div>
                      <div className="text-xs text-slate-500">
                        {item.first_name} {item.last_name}
                        {item.id === currentUser?.id && " (You)"}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {item.email || "—"}
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                        <Icon size={14} />
                        {getRoleLabel(item.role)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          item.is_active
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {item.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        {item.role !== "admin" && (
                          <>
                            <button
                              type="button"
                              title="Edit user"
                              onClick={() => openEditModal(item)}
                              className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                            >
                              <Pencil size={17} />
                            </button>

                            <button
                              type="button"
                              title="Reset password"
                              onClick={() => openPasswordModal(item)}
                              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                            >
                              <KeyRound size={17} />
                            </button>

                            <button
                              type="button"
                              title={
                                item.is_active
                                  ? "Deactivate user"
                                  : "Activate user"
                              }
                              disabled={
                                item.id === currentUser?.id && item.is_active
                              }
                              onClick={() => void handleToggleStatus(item)}
                              className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              {item.is_active ? (
                                <UserX size={17} />
                              ) : (
                                <UserCheck size={17} />
                              )}
                            </button>
                          </>
                        )}

                        {item.role === "admin" && (
                          <span className="px-2 text-xs text-slate-400">
                            Protected account
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredUsers.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-12 text-center text-slate-500"
                  >
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile user cards */}
      <div className="space-y-3 md:hidden">
        {filteredUsers.map((item) => {
          const Icon = roleIcon(item.role);

          return (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-white p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="break-all font-semibold text-slate-800">
                    {item.username}
                    {item.id === currentUser?.id && " (You)"}
                  </p>
                  <p className="mt-1 break-all text-sm text-slate-500">
                    {item.email || "No email"}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                    item.is_active
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {item.is_active ? "Active" : "Inactive"}
                </span>
              </div>

              <div className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                <Icon size={16} />
                {getRoleLabel(item.role)}
              </div>

              {item.role !== "admin" && (
                <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700"
                  >
                    <Pencil size={14} />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => openPasswordModal(item)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700"
                  >
                    <KeyRound size={14} />
                    Reset Password
                  </button>

                  <button
                    type="button"
                    disabled={item.id === currentUser?.id && item.is_active}
                    onClick={() => void handleToggleStatus(item)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 disabled:opacity-40"
                  >
                    {item.is_active ? (
                      <UserX size={14} />
                    ) : (
                      <UserCheck size={14} />
                    )}
                    {item.is_active ? "Deactivate" : "Activate"}
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {filteredUsers.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No users found.
          </div>
        )}
      </div>

      {/* Create user modal */}
      {modal === "create" && (
        <div className="fixed inset-0 z-100 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-xl bg-white p-5 shadow-xl sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800">
                Create New User
              </h2>
              <button type="button" onClick={closeModal}>
                <X size={21} className="text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className={labelClass}>Username</label>
                <input
                  required
                  name="username"
                  value={createForm.username}
                  onChange={handleCreateChange}
                  className={inputClass}
                  placeholder="Enter username"
                />
              </div>

              <div>
                <label className={labelClass}>Email</label>
                <input
                  required
                  type="email"
                  name="email"
                  value={createForm.email}
                  onChange={handleCreateChange}
                  className={inputClass}
                  placeholder="Enter email"
                />
              </div>

              <div>
                <label className={labelClass}>Password</label>
                <input
                  required
                  type="password"
                  name="password"
                  minLength={8}
                  value={createForm.password}
                  onChange={handleCreateChange}
                  className={inputClass}
                  placeholder="Minimum 8 characters"
                />
              </div>

              <div>
                <label className={labelClass}>Role</label>
                <select
                  name="role"
                  value={createForm.role}
                  onChange={handleCreateChange}
                  className={inputClass}
                >
                  <option value="technician">Technician</option>
                  <option value="auditor">Auditor</option>
                </select>
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? "Creating..." : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit user modal */}
      {modal === "edit" && (
        <div className="fixed inset-0 z-100 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-xl bg-white p-5 shadow-xl sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800">Edit User</h2>
              <button type="button" onClick={closeModal}>
                <X size={21} className="text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleUpdateUser} className="space-y-4">
              <div>
                <label className={labelClass}>Username</label>
                <input
                  disabled
                  value={selectedUser?.username ?? ""}
                  className={`${inputClass} bg-slate-100`}
                />
              </div>

              <div>
                <label className={labelClass}>Email</label>
                <input
                  required
                  type="email"
                  name="email"
                  value={editForm.email}
                  onChange={handleEditChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>First Name</label>
                <input
                  name="first_name"
                  value={editForm.first_name}
                  onChange={handleEditChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Last Name</label>
                <input
                  name="last_name"
                  value={editForm.last_name}
                  onChange={handleEditChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Role</label>
                <select
                  name="role"
                  value={editForm.role}
                  onChange={handleEditChange}
                  className={inputClass}
                >
                  <option value="technician">Technician</option>
                  <option value="auditor">Auditor</option>
                </select>
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Password reset modal */}
      {modal === "password" && (
        <div className="fixed inset-0 z-100 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-md rounded-xl bg-white p-5 shadow-xl sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800">
                Reset Password
              </h2>
              <button type="button" onClick={closeModal}>
                <X size={21} className="text-slate-500" />
              </button>
            </div>

            <p className="mb-4 text-sm text-slate-500">
              Set a new password for{" "}
              <strong className="text-slate-800">
                {selectedUser?.username}
              </strong>
              . The user's existing authentication token will be invalidated.
            </p>

            <form onSubmit={handlePasswordReset} className="space-y-4">
              <div>
                <label className={labelClass}>New Password</label>
                <input
                  required
                  type="password"
                  minLength={8}
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  className={inputClass}
                  placeholder="Enter new password"
                />
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {saving ? "Resetting..." : "Reset Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
