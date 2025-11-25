
import React, { useState } from "react";
import {
  X,
  Check,
  Trash2,
  Clock,
  BellOff,
  Info,
  CheckCircle,
  AlertTriangle,
  Zap,
  Loader2,
} from "lucide-react";
import Navbar from "../components/Navbar";

const TYPE_META = {
  info: { icon: <Info className="w-4 h-4" />, bg: "bg-blue-100" },
  success: { icon: <CheckCircle className="w-4 h-4" />, bg: "bg-green-100" },
  warning: { icon: <AlertTriangle className="w-4 h-4" />, bg: "bg-yellow-100" },
  error: { icon: <Zap className="w-4 h-4" />, bg: "bg-red-100" },
};

const sampleNotifications = [
  {
    id: 1,
    type: "info",
    title: "Welcome to SafeNest!",
    body: "Thanks for joining us 🎉",
    source: "System",
    time: "5m ago",
    read: false,
  },
  {
    id: 2,
    type: "success",
    title: "Backup Complete",
    body: "Your device backup finished successfully.",
    source: "SafeNest",
    time: "30m ago",
    read: true,
  },
  {
    id: 3,
    type: "warning",
    title: "Low Battery",
    body: "Your tracker device battery is below 20%.",
    source: "Device",
    time: "1h ago",
    read: false,
  },
];

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(sampleNotifications);
  const [selected, setSelected] = useState(new Set());
  const [loading, setLoading] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const toggleSelect = (id) => {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  };

  const markAllRead = () =>
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

  const deleteSelected = () => {
    setNotifications((prev) => prev.filter((n) => !selected.has(n.id)));
    setSelected(new Set());
  };

  return (
    <div className="min-h-screen bg-gray-50">
     
      <Navbar unreadCount={unreadCount} />

      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold">Notifications</h1>
          <button className="p-2 hover:bg-gray-100 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar */}
<div className="flex gap-3 items-center mb-4">
  <button
    onClick={markAllRead}
    className="px-3 py-1.5 rounded-md bg-blue-600 text-white font-semibold text-sm shadow hover:bg-blue-700 transition"
  >
    Mark all as read
  </button>

  {selected.size > 0 && (
    <button
      onClick={deleteSelected}
      className="px-3 py-1.5 rounded-md bg-red-600 text-white font-semibold text-sm shadow hover:bg-red-700 transition"
    >
      Delete selected ({selected.size})
    </button>
  )}
</div>


        {/* List */}
        <div className="bg-white rounded-lg shadow divide-y">
          {loading ? (
            <div className="p-6 flex justify-center text-gray-500">
              <Loader2 className="w-5 h-5 animate-spin" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              No notifications 🎉
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`p-4 flex gap-3 ${
                  n.read ? "opacity-70" : ""
                } hover:bg-gray-50`}
              >
               <input
                   type="checkbox"
                   checked={selected.has(n.id)}
                   onChange={() => toggleSelect(n.id)}
                   className="w-4 h-4 accent-blue-600 cursor-pointer"
                  />

                <div
                  className={`w-9 h-9 flex items-center justify-center rounded-full ${TYPE_META[n.type].bg}`}
                >
                  {TYPE_META[n.type].icon}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between">
                    <h3 className="font-medium">{n.title}</h3>
                    <span className="text-xs text-gray-400">{n.time}</span>
                  </div>
                  <p className="text-sm text-gray-600">{n.body}</p>
                  <p className="text-xs text-gray-400 mt-1">{n.source}</p>

                  {/* Actions */}
                  <div className="flex gap-3 mt-2 text-xs">
                    <button className="text-blue-600 hover:underline flex items-center gap-1">
                      <Check className="w-3 h-3" /> Mark read
                    </button>
                    <button className="text-yellow-600 hover:underline flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Snooze
                    </button>
                    <button className="text-gray-600 hover:underline flex items-center gap-1">
                      <BellOff className="w-3 h-3" /> Mute
                    </button>
                    <button className="text-red-600 hover:underline flex items-center gap-1">
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        <div className="flex justify-center mt-4">
          <button className="text-blue-600 hover:underline">Load more</button>
        </div>
      </div>
    </div>
  );
}

