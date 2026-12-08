import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import type { User } from "../types/user";
import { userName } from "../types/user";

export default function ProfileCard({ user, onPress }: { user: User; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Voir le profil de ${userName(user)}`} onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <Image source={{ uri: user.image }} style={styles.avatar} />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{userName(user)}</Text>
        <Text style={styles.meta} numberOfLines={1}>{user.company?.title ?? user.email}</Text>
        <Text style={styles.email} numberOfLines={1}>{user.email}</Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { minHeight: 88, flexDirection: "row", alignItems: "center", gap: 14, padding: 14, borderRadius: 18, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E9EAF1" },
  pressed: { opacity: 0.75 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: "#E9EAF1" },
  info: { flex: 1, gap: 4 },
  name: { color: "#191B2A", fontSize: 16, fontWeight: "700" },
  meta: { color: "#5C5F74", fontSize: 13 },
  email: { color: "#888B9B", fontSize: 12 },
  chevron: { color: "#777A8E", fontSize: 27 },
});
