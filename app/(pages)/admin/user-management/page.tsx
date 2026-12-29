"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import { Plus, Users } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

import type { UserListItem, UserRole } from "@/components/user-card";
import UserUpdateForm from "@/components/user-update-form";
import DeleteUserModal from "@/components/delete-user-modal";
import UserDetailsModal from "@/components/user-details-modal";
import PageHeader from "@/components/page-header";
import { PAGE_CONTENT, LIST_PAGE_HEADER_ACTION } from "@/lib/list-page-styles";

type ApiUser = {
  _id?: string;
  id?: string;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  role?: string | null;
  roles?: string[] | null;
  phoneNumber?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
};

function normalizeRole(role: unknown): UserRole | null {
  if (typeof role !== "string") return null;
  const normalized = role.trim().toLowerCase();
  if (
    normalized === "admin" ||
    normalized === "receptionist" ||
    normalized === "editor" ||
    normalized === "photographer"
  ) {
    return normalized;
  }
  return null;
}

function normalizeUser(user: ApiUser, index: number): UserListItem {
  return {
    id: String(user._id ?? user.id ?? index),
    firstName: user.firstName ?? null,
    lastName: user.lastName ?? null,
    email: user.email ?? null,
    roles: (user.roles ?? []).map(normalizeRole).filter((role): role is UserRole => role !== null).length
      ? (user.roles ?? []).map(normalizeRole).filter((role): role is UserRole => role !== null)
      : [normalizeRole(user.role)].filter((role): role is UserRole => role !== null),
    role: normalizeRole(user.role),
    phoneNumber: user.phoneNumber ?? null,
    createdAt: user.createdAt ?? null,
    updatedAt: user.updatedAt ?? null,
  };
}

export default function UserManagementPage() {
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingUser, setEditingUser] = useState<UserListItem | null>(null);
  const [deletingUser, setDeletingUser] = useState<UserListItem | null>(null);
  const [viewingUser, setViewingUser] = useState<UserListItem | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadUsers() {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get<ApiUser[]>("/api/users");
        const data = res.data;
        if (!cancelled) {
          setUsers((data ?? []).map(normalizeUser));
        }
      } catch (e) {
        if (!cancelled) {
          setUsers([]);
          if (axios.isAxiosError(e)) {
            const status = e.response?.status;
            const message = status === 403 ? "You don't have permission to view users." : "Failed to load users.";
            setError(message);
          } else {
            setError(e instanceof Error ? e.message : "Failed to load users.");
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadUsers();
    return () => {
      cancelled = true;
    };
  }, []);



  return (
    <div className={PAGE_CONTENT}>
      {/* Header (matches Figma, but uses existing project accent colors) */}
      <div className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white px-6 py-4 shadow-2xs">
        <PageHeader
          title="User Management"
          icon={Users}
          subtitle="Manage staff accounts, roles, and access permissions."
        />

        <Link
          href="/signup"
          className={`${LIST_PAGE_HEADER_ACTION} appearance-none`}
        >
          <Plus className="h-4 w-4" aria-hidden />
          Create User
        </Link>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="rounded-2xl border border-gray-200 bg-white px-4 py-8 text-center text-sm text-gray-500 shadow-2xs">
          Loading users...
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xs">
          <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-gray-900">All Users</h2>
              <p className="mt-1 text-xs text-gray-500">{users.length} user{users.length === 1 ? "" : "s"} · Users are listed once with all assigned roles.</p>
            </div>
          </div>
          {users.length === 0 ? (
            <div className="px-5 py-12 text-center text-sm text-gray-500">No users found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">User</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Assigned Roles</th>
                    <th scope="col" className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {users.map((user) => {
                    const name = `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || user.email || "User";
                    const assignedRoles = user.roles?.length ? user.roles : user.role ? [user.role] : [];
                    return (
                      <tr key={user.id} className="hover:bg-gray-50/80">
                        <td className="whitespace-nowrap px-6 py-4">
                          <button type="button" onClick={() => setViewingUser(user)} className="text-left">
                            <span className="block text-sm font-medium text-gray-900 hover:text-[#1d3658]">{name}</span>
                            <span className="mt-1 block text-xs text-gray-500">{user.email}</span>
                          </button>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-wrap gap-2">
                            {assignedRoles.length ? assignedRoles.map((role) => (
                              <span key={role} className="inline-flex items-center rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-700">
                                {role.charAt(0).toUpperCase() + role.slice(1)}
                              </span>
                            )) : <span className="text-sm text-gray-400">No roles assigned</span>}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button type="button" onClick={() => setViewingUser(user)} className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50">View</button>
                            <button type="button" onClick={() => setEditingUser(user)} className="rounded-lg bg-[#1d3658] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#152843]">Edit</button>
                            <button type="button" onClick={() => setDeletingUser(user)} className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50">Delete</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <UserDetailsModal
        show={!!viewingUser}
        user={viewingUser}
        onCloseAction={() => setViewingUser(null)}
      />

      {editingUser && (
        <UserUpdateForm
          user={editingUser}
          onClose={() => setEditingUser(null)}
          onUpdated={(updated) => {
            setUsers((prev) =>
              prev.map((u) => (u.id === updated.id ? updated : u))
            );
            setEditingUser(null);
          }}
        />
      )}

      {deleteError && (
        <div className="fixed bottom-4 right-4 z-50 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 shadow-lg">
          {deleteError}
        </div>
      )}

      <DeleteUserModal
        show={!!deletingUser}
        userName={
          deletingUser
            ? `${deletingUser.firstName ?? ''} ${deletingUser.lastName ?? ''}`.trim() ||
              deletingUser.email ||
              undefined
            : undefined
        }
        onCancelAction={() => {
          setDeletingUser(null);
          setDeleteError(null);
        }}
        onConfirmAction={async () => {
          if (!deletingUser) return;
          setDeleteError(null);
          try {
            await axios.delete(`/api/users/${deletingUser.id}`);
            toast.success('User deleted successfully.');
            setUsers((prev) => prev.filter((u) => u.id !== deletingUser.id));
            setDeletingUser(null);
          } catch (e) {
            const msg = axios.isAxiosError(e)
              ? (e.response?.data as { message?: string })?.message ?? 'Failed to delete user.'
              : 'Failed to delete user.';
            setDeleteError(msg);
            setDeletingUser(null);
          }
        }}
      />
    </div>
  );
}