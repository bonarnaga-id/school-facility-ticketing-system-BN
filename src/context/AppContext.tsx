"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { User, Category, Location, NotificationItem } from "@/types";

interface Toast {
  id: string;
  type: "success" | "error" | "info" | "warning";
  message: string;
}

interface AppContextType {
  currentUser: User | null;
  setCurrentUser: (user: User) => void;
  usersList: User[];
  categoriesList: Category[];
  locationsList: Location[];
  notifications: NotificationItem[];
  unreadNotificationCount: number;
  markNotificationsAsRead: () => Promise<void>;
  toasts: Toast[];
  addToast: (message: string, type?: "success" | "error" | "info" | "warning") => void;
  removeToast: (id: string) => void;
  isNewTicketModalOpen: boolean;
  setIsNewTicketModalOpen: (open: boolean) => void;
  refreshKey: number;
  triggerRefresh: () => void;
  isLoadingInitial: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUserState] = useState<User | null>(null);
  const [usersList, setUsersList] = useState<User[]>([]);
  const [categoriesList, setCategoriesList] = useState<Category[]>([]);
  const [locationsList, setLocationsList] = useState<Location[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isNewTicketModalOpen, setIsNewTicketModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isLoadingInitial, setIsLoadingInitial] = useState(true);

  const triggerRefresh = useCallback(() => {
    setRefreshKey((prev) => prev + 1);
  }, []);

  const addToast = useCallback((message: string, type: "success" | "error" | "info" | "warning" = "success") => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const setCurrentUser = useCallback((user: User) => {
    setCurrentUserState(user);
    if (typeof window !== "undefined") {
      localStorage.setItem("yb_active_user_id", String(user.id));
    }
  }, []);

  // Fetch initial master data
  useEffect(() => {
    async function loadMasterData() {
      try {
        setIsLoadingInitial(true);
        // Ensure seeded & fetch users, categories, locations, notifications
        const [usersRes, catRes, locRes, notifRes] = await Promise.all([
          fetch("/api/users"),
          fetch("/api/categories"),
          fetch("/api/locations"),
          fetch("/api/notifications"),
        ]);

        const usersData = await usersRes.json();
        const catData = await catRes.json();
        const locData = await locRes.json();
        const notifData = await notifRes.json();

        if (usersData.success && usersData.data?.length > 0) {
          setUsersList(usersData.data);
          // Restore saved user or default to Pelapor Guru or Sarpras
          const savedId = typeof window !== "undefined" ? localStorage.getItem("yb_active_user_id") : null;
          const found = usersData.data.find((u: User) => String(u.id) === savedId);
          if (found) {
            setCurrentUserState(found);
          } else {
            // Default to Ustadzah Sarah (Guru) or Ustadz Salman (Kepala Sarpras)
            setCurrentUserState(usersData.data[0]);
          }
        }

        if (catData.success) {
          setCategoriesList(catData.data || []);
        }

        if (locData.success) {
          setLocationsList(locData.data || []);
        }

        if (notifData.success) {
          setNotifications(notifData.data || []);
        }
      } catch (err) {
        console.error("Failed to load initial master data:", err);
      } finally {
        setIsLoadingInitial(false);
      }
    }

    loadMasterData();
  }, [refreshKey]);

  const markNotificationsAsRead = async () => {
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAll: true }),
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error("Failed to mark notifications read:", err);
    }
  };

  const unreadNotificationCount = notifications.filter((n) => !n.isRead).length;

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        usersList,
        categoriesList,
        locationsList,
        notifications,
        unreadNotificationCount,
        markNotificationsAsRead,
        toasts,
        addToast,
        removeToast,
        isNewTicketModalOpen,
        setIsNewTicketModalOpen,
        refreshKey,
        triggerRefresh,
        isLoadingInitial,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
