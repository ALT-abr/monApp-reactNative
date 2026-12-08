import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { router, Stack } from "expo-router";
import ProfileCard from "../composent/ProfileCard";
import { useFavorites } from "../context/FavoritesContext";
import { fetchUsers } from "../services/users";
import type { User } from "../types/user";

export default function FavoritesScreen() {
  const { favoriteIds, createdUsers } = useFavorites();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(favoriteIds.length > 0);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (refresh = false) => {
    if (favoriteIds.length === 0) { setUsers([]); setLoading(false); return; }
    setError(null);
    if (refresh) setRefreshing(true); else setLoading(true);
    try { setUsers(await fetchUsers()); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Impossible de charger les profils."); }
    finally { setLoading(false); setRefreshing(false); }
  }, [favoriteIds.length]);

  useEffect(() => { void load(); }, [load]);

  const favorites = useMemo(() => {
    const allUsers = [...createdUsers, ...users];
    return favoriteIds.map((id) => allUsers.find((user) => user.id === id)).filter((user): user is User => Boolean(user));
  }, [createdUsers, favoriteIds, users]);

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: "Favoris" }} />
      {loading ? <View style={styles.state}><ActivityIndicator size="large" color="#6750D8" /><Text style={styles.muted}>Chargement des favoris…</Text></View>
        : error && favorites.length === 0 ? <View style={styles.state}><Text style={styles.heading}>Connexion impossible</Text><Text style={styles.muted}>{error}</Text><Pressable onPress={() => void load()} style={styles.retry}><Text style={styles.buttonText}>Réessayer</Text></Pressable></View>
          : <FlatList
            data={favorites}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => <ProfileCard user={item} onPress={() => router.push({ pathname: "/profile/[id]", params: { id: String(item.id) } })} />}
            contentContainerStyle={styles.list}
            ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void load(true)} tintColor="#6750D8" />}
            ListHeaderComponent={<View style={styles.intro}><Text style={styles.title}>Tes favoris</Text><Text style={styles.muted}>{favoriteIds.length} profil{favoriteIds.length > 1 ? "s" : ""} enregistré{favoriteIds.length > 1 ? "s" : ""}</Text></View>}
            ListEmptyComponent={<View style={styles.empty}><Text style={styles.heart}>♡</Text><Text style={styles.heading}>Pas encore de favoris</Text><Text style={styles.muted}>Ouvre un profil et ajoute-le à tes favoris pour le retrouver ici.</Text><Pressable accessibilityRole="button" onPress={() => router.replace("/")} style={styles.retry}><Text style={styles.buttonText}>Découvrir les profils</Text></Pressable></View>}
            ListFooterComponent={error ? <Text style={styles.error}>{error} · Tire la liste vers le bas pour réessayer.</Text> : undefined}
          />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F6F6FA" },
  list: { flexGrow: 1, padding: 20, paddingBottom: 36 },
  intro: { gap: 7, paddingTop: 8, paddingBottom: 20 },
  title: { color: "#191B2A", fontSize: 28, fontWeight: "800" },
  state: { flex: 1, alignItems: "center", justifyContent: "center", padding: 28, gap: 12 },
  empty: { flex: 1, minHeight: 350, alignItems: "center", justifyContent: "center", gap: 12, padding: 24 },
  heart: { color: "#6750D8", fontSize: 56 },
  heading: { color: "#191B2A", fontSize: 20, fontWeight: "700", textAlign: "center" },
  muted: { color: "#74778A", fontSize: 14, textAlign: "center" },
  retry: { marginTop: 8, minHeight: 46, justifyContent: "center", paddingHorizontal: 22, borderRadius: 14, backgroundColor: "#6750D8" },
  buttonText: { color: "white", fontWeight: "700" },
  error: { marginTop: 16, color: "#A33E4B", textAlign: "center" },
});
