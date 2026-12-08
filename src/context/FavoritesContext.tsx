import { createContext, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { User } from "../types/user";

type FavoritesValue = {
  favoriteIds: number[];
  toggleFavorite: (id: number) => void;
  isFavorite: (id: number) => boolean;
  createdUsers: User[];
  addCreatedUser: (user: User) => void;
};

const FavoritesContext = createContext<FavoritesValue | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [createdUsers, setCreatedUsers] = useState<User[]>([]);

  const value = useMemo<FavoritesValue>(() => ({
    favoriteIds,
    toggleFavorite: (id) => setFavoriteIds((current) => current.includes(id)
      ? current.filter((favoriteId) => favoriteId !== id)
      : [...current, id]),
    isFavorite: (id) => favoriteIds.includes(id),
    createdUsers,
    addCreatedUser: (user) => setCreatedUsers((current) => [user, ...current]),
  }), [favoriteIds, createdUsers]);

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error("useFavorites doit être utilisé sous FavoritesProvider");
  return context;
}
