import { useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import type { TextInputInstance } from "react-native";
import { router, Stack } from "expo-router";
import { useFavorites } from "../context/FavoritesContext";
import { createUser } from "../services/users";

export default function NewProfileScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const sendingRef = useRef(false);
  const emailRef = useRef<TextInputInstance>(null);
  const { addCreatedUser } = useFavorites();

  const cleanName = name.trim();
  const cleanEmail = email.trim();
  const nameError = !cleanName ? "Saisis ton nom." : null;
  const emailError = !cleanEmail ? "Saisis ton adresse e-mail." : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ? "Adresse e-mail invalide." : null;

  async function submit() {
    setSubmitted(true);
    setRequestError(null);
    if (nameError || emailError || sendingRef.current) return;
    sendingRef.current = true;
    setSending(true);
    try {
      const firstName = cleanName.split(/\s+/)[0];
      const created = await createUser(firstName, cleanEmail);
      addCreatedUser({
        ...created,
        firstName,
        lastName: cleanName.split(/\s+/).slice(1).join(" "),
        email: cleanEmail,
        image: created.image ?? "",
      });
      router.back();
    } catch (reason) {
      setRequestError(reason instanceof Error ? reason.message : "L’envoi a échoué. Réessaie.");
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Stack.Screen options={{ title: "Nouveau profil", presentation: "modal" }} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.intro}>
          <Text style={styles.kicker}>REJOINDRE LA COMMUNAUTÉ</Text>
          <Text style={styles.title}>Créer un profil</Text>
          <Text style={styles.subtitle}>Renseigne ton nom et ton adresse e-mail.</Text>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Nom complet</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Ex. Alex Martin"
            placeholderTextColor="#9B9DAB"
            autoCapitalize="words"
            autoComplete="name"
            returnKeyType="next"
            onSubmitEditing={() => emailRef.current?.focus()}
            style={[styles.input, submitted && nameError ? styles.inputError : null]}
            accessibilityLabel="Nom complet"
          />
          {submitted && nameError ? <Text style={styles.errorText}>{nameError}</Text> : null}
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Adresse e-mail</Text>
          <TextInput
            ref={emailRef}
            value={email}
            onChangeText={setEmail}
            placeholder="alex@exemple.fr"
            placeholderTextColor="#9B9DAB"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            returnKeyType="done"
            onSubmitEditing={() => void submit()}
            style={[styles.input, submitted && emailError ? styles.inputError : null]}
            accessibilityLabel="Adresse e-mail"
          />
          {submitted && emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}
        </View>

        {requestError ? <Text accessibilityRole="alert" style={styles.requestError}>{requestError}</Text> : null}
        <Pressable accessibilityRole="button" accessibilityState={{ disabled: sending }} disabled={sending} onPress={() => void submit()} style={({ pressed }) => [styles.submitButton, pressed && styles.pressed, sending && styles.disabled]}>
          <Text style={styles.submitText}>{sending ? "Envoi en cours…" : "Créer le profil"}</Text>
        </Pressable>
        <Text style={styles.note}>Le profil ajouté apparaîtra en tête de la liste.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F6F6FA" },
  content: { flexGrow: 1, padding: 22, paddingTop: 32, gap: 22 },
  intro: { gap: 8, marginBottom: 8 },
  kicker: { color: "#6750D8", fontSize: 11, fontWeight: "800", letterSpacing: 1.4 },
  title: { color: "#191B2A", fontSize: 28, fontWeight: "800" },
  subtitle: { color: "#74778A", fontSize: 15 },
  fieldGroup: { gap: 8 },
  label: { color: "#292B3B", fontSize: 14, fontWeight: "700" },
  input: { minHeight: 54, paddingHorizontal: 15, borderRadius: 14, borderWidth: 1, borderColor: "#E2E2EB", backgroundColor: "white", color: "#191B2A", fontSize: 16 },
  inputError: { borderColor: "#C43D52" },
  errorText: { color: "#B32F46", fontSize: 13 },
  requestError: { color: "#B32F46", fontSize: 14 },
  submitButton: { minHeight: 54, alignItems: "center", justifyContent: "center", borderRadius: 16, backgroundColor: "#6750D8", marginTop: 4 },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.55 },
  submitText: { color: "white", fontSize: 16, fontWeight: "700" },
  note: { color: "#898B9A", fontSize: 13, textAlign: "center" },
});
