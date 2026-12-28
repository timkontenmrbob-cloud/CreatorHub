"use client";

import { useState, useEffect, useCallback } from "react";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice } from "@/components/ui/notice";
import { PageTitle } from "@/components/ui/page-title";
import { formatShortDateWIB } from "@/lib/utils";
import { Search } from "lucide-react";

interface TeamUser {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  role: "super_admin" | "admin" | "creator";
  isSuperAdmin: boolean;
  createdAt: string;
}

interface AuditLog {
  id: string;
  target_user_id: string;
  target_email: string;
  action: string;
  performed_by_email: string;
  notes?: string;
  created_at: string;
}

export default function AdminTeamPage() {
  const [users, setUsers] = useState<TeamUser[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<TeamUser | null>(null);
  const [actionType, setActionType] = useState<"assign" | "revoke" | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionNotes, setActionNotes] = useState("");
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadTeamData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/roles");
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
        setAuditLogs(data.auditLogs || []);
      } else {
        const err = await res.json();
        setToastMessage({ type: "error", text: err.error || "Gagal memuat data tim." });
      }
    } catch {
      setToastMessage({ type: "error", text: "Koneksinya terputus. Coba lagi." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    async function init() {
      try {
        const res = await fetch("/api/admin/roles");
        if (res.ok) {
          const data = await res.json();
          if (!ignore) {
            setUsers(data.users || []);
            setAuditLogs(data.auditLogs || []);
          }
        } else if (!ignore) {
          const err = await res.json();
          setToastMessage({ type: "error", text: err.error || "Gagal memuat data tim." });
        }
      } catch {
        if (!ignore) {
          setToastMessage({ type: "error", text: "Koneksinya terputus. Coba lagi." });
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }
    init();
    return () => {
      ignore = true;
    };
  }, []);

  const handleActionClick = (user: TeamUser, action: "assign" | "revoke") => {
    setSelectedUser(user);
    setActionType(action);
    setActionNotes("");
  };

  const handleConfirmAction = async () => {
    if (!selectedUser || !actionType) return;
    setIsSubmitting(true);
    setToastMessage(null);

    try {
      const res = await fetch("/api/admin/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: actionType === "assign" ? "assign_admin" : "revoke_admin",
          targetUserId: selectedUser.id,
          notes: actionNotes.trim() || undefined,
        }),
      });

      const result = await res.json();

      if (res.ok) {
        setToastMessage({
          type: "success",
          text: result.message || "Hak akses berhasil diperbarui.",
        });
        setSelectedUser(null);
        setActionType(null);
        await loadTeamData();
      } else {
        setToastMessage({
          type: "error",
          text: result.error || "Gagal memperbarui hak akses.",
        });
      }
    } catch {
      setToastMessage({
        type: "error",
        text: "Koneksinya terputus. Coba lagi.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const tim = filteredUsers.filter((u) => u.role !== "creator");
  const kreator = filteredUsers.filter((u) => u.role === "creator");
  const mencari = searchQuery.trim().length > 0;

  const baris = (u: TeamUser) => (
    <div key={u.id} className="flex items-center gap-3.5 py-3.5 border-t border-border-subtle first:border-0">
      <Avatar name={u.fullName} src={u.avatarUrl} size="lg" />
      <span className="flex-1 min-w-0">
        <b className="block truncate">{u.fullName}</b>
        <span className="block text-sm text-text-secondary truncate">{u.email}</span>
      </span>
      {u.isSuperAdmin ? (
        <Badge variant="warning">Admin utama</Badge>
      ) : (
        <Button variant={u.role === "admin" ? "outline" : "secondary"} onClick={() => handleActionClick(u, u.role === "admin" ? "revoke" : "assign")}>
          {u.role === "admin" ? "Cabut akses" : "Jadikan admin"}
        </Button>
      )}
    </div>
  );

  return (
    <ProtectedRoute requiredRole="super_admin">
      <div className="max-w-3xl flex flex-col gap-4 lg:gap-5">
        <PageTitle>Tim admin</PageTitle>
        {toastMessage && (
          <Notice type={toastMessage.type} onClose={() => setToastMessage(null)}>
            {toastMessage.text}
          </Notice>
        )}
        <Input
          aria-label="Cari orang"
          placeholder="Cari nama atau email untuk dijadikan admin"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          leftIcon={<Search className="w-4.5 h-4.5" />}
        />
        {loading ? (
          <div className="sk h-72" />
        ) : (
          <>
            {tim.length > 0 && <Card className="px-4 sm:px-6 py-1">{tim.map(baris)}</Card>}
            {mencari && kreator.length > 0 && <Card className="px-4 sm:px-6 py-1">{kreator.map(baris)}</Card>}
            {mencari && filteredUsers.length === 0 && <EmptyState icon="person" title="Tidak ketemu" />}
            {auditLogs.length > 0 && !mencari && (
              <section className="flex flex-col gap-3">
                <h2 className="text-lg font-bold">Riwayat akses</h2>
                <Card className="px-4 sm:px-6 py-1">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="flex items-center gap-3.5 py-3.5 border-t border-border-subtle first:border-0">
                      <span className="flex-1 min-w-0">
                        <b className="block truncate">{log.target_email}</b>
                        <span className="block text-sm text-text-secondary">
                          {log.action === "assign_admin" ? "Dijadikan admin" : "Aksesnya dicabut"} oleh {log.performed_by_email}
                          {log.notes && `. ${log.notes}`}
                        </span>
                      </span>
                      <span className="text-sm text-text-secondary whitespace-nowrap">{formatShortDateWIB(log.created_at)}</span>
                    </div>
                  ))}
                </Card>
              </section>
            )}
          </>
        )}

        <Dialog
          isOpen={!!(selectedUser && actionType)}
          onClose={() => {
            if (isSubmitting) return;
            setSelectedUser(null);
            setActionType(null);
          }}
          title={actionType === "assign" ? `Jadikan ${selectedUser?.fullName} admin?` : `Cabut akses ${selectedUser?.fullName}?`}
          className="max-w-md"
        >
          <div className="flex flex-col gap-4">
            <p>
              {actionType === "assign"
                ? "Dia bisa mengecek video, memberi poin, memproses hadiah, dan mengubah isi website."
                : "Dia kembali jadi kreator biasa dan tidak bisa membuka halaman admin."}
            </p>
            <Input label="Catatan" placeholder="Boleh dikosongkan" value={actionNotes} onChange={(e) => setActionNotes(e.target.value)} />
            <Button size="lg" variant={actionType === "assign" ? "primary" : "danger"} onClick={handleConfirmAction} isLoading={isSubmitting}>
              {actionType === "assign" ? "Jadikan admin" : "Cabut akses"}
            </Button>
          </div>
        </Dialog>
      </div>
    </ProtectedRoute>
  );
}
