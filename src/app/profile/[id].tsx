import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { useFavorites } from "../../context/FavoritesContext";
import { fetchUser } from "../../services/users";
import type { User } from "../../types/user";
import { userName } from "../../types/user";

export default function ProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const profileId = Array.isArray(id) ? id[0] : id;
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toggleFavorite, isFavorite, createdUsers } = useFavorites();

  const loadProfile = useCallback(async () => {
    if (!profileId) { setError("Identifiant du profil manquant."); setLoading(false); return; }
    setLoading(true); setError(null);
    try {
      const created = createdUsers.find((item) => String(item.id) === profileId);
      setUser(created ?? await fetchUser(profileId));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Impossible de charger ce profil.");
    } finally { setLoading(false); }
  }, [createdUsers, profileId]);

  useEffect(() => { void loadProfile(); }, [loadProfile]);

  if (loading) return <Centered><ActivityIndicator size="large" color="#6750D8" /><Text style={styles.muted}>Chargement du profil…</Text></Centered>;
  if (error || !user) return <Centered><Text style={styles.heading}>Profil introuvable</Text><Text style={styles.muted}>{error ?? "Ce profil n’existe pas."}</Text><Pressable accessibilityRole="button" onPress={() => void loadProfile()} style={styles.retry}><Text style={styles.buttonText}>Réessayer</Text></Pressable></Centered>;

  const favorite = isFavorite(user.id);
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: userName(user) }} />
      <View style={styles.hero}>
        {user.image ? <Image source={{ uri: user.image }} style={{ width: 104, height: 104, borderRadius: 52, backgroundColor: "#ECEAF8", marginBottom: 7 }} /> : <View style={styles.avatarFallback}><Text style={styles.initial}>{user.firstName.slice(0, 1).toUpperCase()}</Text></View>}
        <Text style={styles.name}>{userName(user)}</Text>
        <Text style={styles.role}>{user.company?.title ?? "Membre de la communauté"}</Text>
        <Text style={styles.location}>{user.address?.city ?? ""}</Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>À propos</Text>
        <View style={styles.infoCard}>
          <InfoRow label="E-mail" value={user.email} />
          {user.phone ? <InfoRow label="Téléphone" value={user.phone} /> : null}
          {user.age ? <InfoRow label="Âge" value={`${user.age} ans`} /> : null}
          {user.company?.name ? <InfoRow label="Entreprise" value={user.company.name} /> : null}
          {user.address?.city ? <InfoRow label="Ville" value={user.address.city} /> : null}
        </View>
      </View>
      <Pressable accessibilityRole="button" accessibilityState={{ selected: favorite }} onPress={() => toggleFavorite(user.id)} style={[styles.favoriteButton, favorite && styles.favoriteActive]}>
        <Text style={[styles.buttonText, favorite && styles.favoriteActiveText]}>{favorite ? "♥  Retirer des favoris" : "♡  Ajouter aux favoris"}</Text>
      </Pressable>
    </ScrollView>
  );
}

function Centered({ children }: { children: React.ReactNode }) { return <View style={styles.centered}>{children}</View>; }
function InfoRow({ label, value }: { label: string; value: string }) { return <View style={styles.row}><Text style={styles.label}>{label}</Text><Text style={styles.value}>{value}</Text></View>; }

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, paddingBottom: 38, gap: 22, backgroundColor: "#F6F6FA" },
  centered: { flex: 1, minHeight: 300, alignItems: "center", justifyContent: "center", padding: 28, gap: 14, backgroundColor: "#F6F6FA" },
  hero: { alignItems: "center", padding: 28, borderRadius: 24, backgroundColor: "#FFFFFF", gap: 8 },
  avatar: { width: 104, height: 104, borderRadius: 52, backgroundColor: "#ECEAF8", marginBottom: 7 },
  avatarFallback: { width: 104, height: 104, borderRadius: 52, backgroundColor: "#ECEAF8", alignItems: "center", justifyContent: "center", marginBottom: 7 },
  initial: { color: "#6750D8", fontSize: 36, fontWeight: "800" },
  name: { color: "#191B2A", fontSize: 24, fontWeight: "800", textAlign: "center" },
  role: { color: "#66697D", fontSize: 15, textAlign: "center" },
  location: { color: "#9193A1", fontSize: 13 },
  section: { gap: 11 },
  sectionTitle: { color: "#191B2A", fontSize: 18, fontWeight: "700" },
  infoCard: { paddingHorizontal: 16, borderRadius: 18, backgroundColor: "#FFFFFF" },
  row: { minHeight: 55, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: "#E6E6EC" },
  label: { color: "#787B8C", fontSize: 14 },
  value: { flexShrink: 1, color: "#242637", fontSize: 14, fontWeight: "600", textAlign: "right" },
  favoriteButton: { minHeight: 52, alignItems: "center", justifyContent: "center", borderRadius: 16, backgroundColor: "#6750D8" },
  favoriteActive: { backgroundColor: "#ECEAF8" },
  buttonText: { color: "white", fontSize: 15, fontWeight: "700" },
  favoriteActiveText: { color: "#6750D8" },
  heading: { color: "#191B2A", fontSize: 20, fontWeight: "700" },
  muted: { color: "#74778A", textAlign: "center" },
  retry: { marginTop: 6, minHeight: 46, justifyContent: "center", paddingHorizontal: 22, borderRadius: 14, backgroundColor: "#6750D8" },
});
