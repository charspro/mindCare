"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Bell, Check, X } from "lucide-react";

export default function NotificationsBell({ userId }: { userId?: string }) {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    if (!userId) return;
    let mounted = true;
    const load = async () => {
      const { data } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(20);
      if (mounted && data) setNotifications(data as any[]);
    };
    load();
    return () => { mounted = false; };
  }, [userId]);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const markRead = async (id: string) => {
    await supabase.from("notifications").update({ is_read: true }).eq("id", id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
  };

  return (
    <div className="relative">
      <button onClick={() => setOpen(o => !o)} className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors">
        <div className="relative">
          <Bell className="w-5 h-5 text-white" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 text-xs bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center">{unreadCount}</span>
          )}
        </div>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-lg z-50">
          <div className="p-3 border-b flex items-center justify-between">
            <strong>Notificaciones</strong>
            <button onClick={() => { setNotifications([]); }} className="text-sm text-gray-500">Limpiar</button>
          </div>
          <div className="max-h-72 overflow-auto">
            {notifications.length === 0 && (
              <div className="p-4 text-sm text-gray-500">No hay notificaciones</div>
            )}
            {notifications.map(n => (
              <div key={n.id} className={`p-3 border-b flex items-start gap-2 ${n.is_read ? "bg-white" : "bg-gray-50"}`}>
                <div className="flex-1">
                  <div className="text-sm font-semibold">{n.title || n.type}</div>
                  <div className="text-xs text-gray-600">{n.message}</div>
                  <div className="text-xs text-gray-400 mt-1">{new Date(n.created_at).toLocaleString()}</div>
                </div>
                <div className="flex flex-col gap-1">
                  {!n.is_read ? (
                    <button title="Marcar leído" onClick={() => markRead(n.id)} className="p-1 rounded bg-green-50 text-green-600 hover:bg-green-100">
                      <Check className="w-4 h-4" />
                    </button>
                  ) : (
                    <div className="p-1 rounded bg-gray-100 text-gray-600">
                      <X className="w-4 h-4" />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
