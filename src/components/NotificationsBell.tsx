import { useEffect, useState } from "react";
import { Bell, Check } from "lucide-react";
import { api, type NotificationRow } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";

export function NotificationsBell() {
  const [items, setItems] = useState<NotificationRow[]>([]);
  const [open, setOpen] = useState(false);

  async function load() {
    try {
      const { notifications } = await api.notifications();
      setItems(notifications);
    } catch {
      setItems([]);
    }
  }

  useEffect(() => {
    load();
    const interval = window.setInterval(load, 15000);
    return () => {
      window.clearInterval(interval);
    };
  }, []);

  const unread = items.filter((n) => !n.read).length;

  async function markAllRead() {
    if (unread === 0) return;
    await api.markNotificationsRead();
    load();
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
              {unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b p-3">
          <p className="text-sm font-semibold">Notifications</p>
          {unread > 0 && (
            <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={markAllRead}>
              <Check className="mr-1 h-3 w-3" /> Mark all read
            </Button>
          )}
        </div>
        <div className="max-h-80 overflow-y-auto">
          {items.length === 0 && (
            <p className="p-6 text-center text-xs text-muted-foreground">No notifications yet.</p>
          )}
          {items.map((n) => (
            <div
              key={n.id}
              className={`border-b p-3 text-sm ${n.read ? "opacity-60" : "bg-muted/40"}`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="font-medium">{n.title}</p>
                <Badge variant="outline" className="text-[10px]">
                  {n.kind}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{n.message}</p>
              <p className="mt-1 text-[10px] text-muted-foreground">
                {new Date(n.created_at).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
