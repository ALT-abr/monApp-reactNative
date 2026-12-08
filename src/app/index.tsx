import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { Stack, router } from "expo-router";
import ProfileCard from "../composent/ProfileCard";
import { useFavorites } from "../context/FavoritesContext";
import { fetchUsers } from "../services/users";
import type { User } from "../types/user";

export default function ProfilesScreen() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { favoriteIds, createdUsers } = useFavorites();

  const loadUsers = useCallback(async (refresh = false) => {
    setError(null);
    if (refresh) setRefreshing(true);
    else setLoading(true);
    try {
      setUsers(await fetchUsers());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Impossible de charger les profils.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { void loadUsers(); }, [loadUsers]);

  const profiles = useMemo(() => {
    const newIds = new Set(createdUsers.map((user) => user.id));
    return [...createdUsers, ...users.filter((user) => !newIds.has(user.id))];
  }, [createdUsers, users]);

  const openProfile = (user: User) => router.push({ pathname: "/profile/[id]", params: { id: String(user.id) } });
  const headerActions = () => (
    <View style={styles.headerActions}>
      <Pressable accessibilityRole="button" accessibilityLabel="Voir les favoris" onPress={() => router.push("/favoris")} style={styles.headerButton}>
        <Text style={styles.headerButtonText}>♥ {favoriteIds.length}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Ajouter un profil" onPress={() => router.push("/new")} style={[styles.headerButton, styles.addButton]}>
        <Text style={styles.addButtonText}>＋</Text>
      </Pressable>
    </View>
  );

  if (loading) return <StateView><ActivityIndicator size="large" color="#6750D8" /><Text style={styles.stateText}>Chargement des profils…</Text></StateView>;
  if (error && profiles.length === 0) return <StateView><Text style={styles.stateTitle}>Connexion impossible</Text><Text style={styles.stateText}>{error}</Text><RetryButton onPress={() => void loadUsers()} /></StateView>;

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: "Profils", headerRight: headerActions }} />
      <FlatList
        data={profiles}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <ProfileCard user={item} onPress={() => openProfile(item)} />}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadUsers(true)} tintColor="#6750D8" />}
        ListHeaderComponent={<View style={styles.intro}><Text style={styles.kicker}>LA COMMUNAUTÉ</Text><Text style={styles.title}>Découvre les profils</Text><Text style={styles.subtitle}>{profiles.length} personnes · {favoriteIds.length} favoris</Text></View>}
        ListEmptyComponent={<StateView><Text style={styles.stateTitle}>Aucun profil</Text><Text style={styles.stateText}>Tire la liste vers le bas pour réessayer.</Text></StateView>}
        ListFooterComponent={error ? <Text style={styles.inlineError}>{error} · Tire la liste vers le bas pour réessayer.</Text> : undefined}
      />
    </View>
  );
}

function StateView({ children }: { children: React.ReactNode }) {
  return <View style={styles.state}>{children}</View>;
}

function RetryButton({ onPress }: { onPress: () => void }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={styles.retry}><Text style={styles.retryText}>Réessayer</Text></Pressable>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F6F6FA" },
  list: { padding: 20, paddingBottom: 36 },
  intro: { paddingTop: 8, paddingBottom: 22, gap: 7 },
  kicker: { color: "#6750D8", fontSize: 11, fontWeight: "800", letterSpacing: 1.5 },
  title: { color: "#191B2A", fontSize: 28, fontWeight: "800" },
  subtitle: { color: "#74778A", fontSize: 14 },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 8, marginRight: 6 },
  headerButton: { minWidth: 42, minHeight: 38, justifyContent: "center", alignItems: "center", borderRadius: 12, paddingHorizontal: 10, backgroundColor: "#F0EDFF" },
  headerButtonText: { color: "#6750D8", fontSize: 14, fontWeight: "700" },
  addButton: { backgroundColor: "#6750D8" },
  addButtonText: { color: "white", fontSize: 24, lineHeight: 28 },
  state: { flex: 1, minHeight: 240, alignItems: "center", justifyContent: "center", padding: 28, gap: 12, backgroundColor: "#F6F6FA" },
  stateTitle: { color: "#191B2A", fontSize: 20, fontWeight: "700", textAlign: "center" },
  stateText: { color: "#74778A", fontSize: 15, textAlign: "center" },
  retry: { marginTop: 8, minHeight: 46, justifyContent: "center", borderRadius: 14, paddingHorizontal: 22, backgroundColor: "#6750D8" },
  retryText: { color: "white", fontWeight: "700" },
  inlineError: { marginTop: 16, color: "#A33E4B", fontSize: 13, textAlign: "center" },
});
