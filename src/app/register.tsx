import { Link } from "expo-router";
import { useContext, useState } from "react";
import { KeyboardAvoidingView, Pressable,StyleSheet,Text, TextInput,View} from "react-native";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";

const RegisterScreen = () => {
  const { register } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);
  const [username, setUsername] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<boolean>(false);

  const handleRegister = async () => {
    if (busy) return; // niet twee keer tegelijk registreren
    if (username.trim() === "") {
      setError("Kies een gebruikersnaam.");
      return;
    }
    setBusy(true);
    setError(null);
    const message = await register(email.trim(), password, username.trim());
    setError(message);
    setBusy(false);
  };

  return (
    
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.background }]}
      behavior="padding"
    >
      <Text style={[styles.title, { color: theme.text }]}>Account aanmaken</Text>
      <Text style={[styles.subtitle, { color: theme.muted }]}>Begin vandaag met je collectie</Text>

      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Text style={[styles.label, { color: theme.muted }]}>GEBRUIKERSNAAM</Text>
        <TextInput
          style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background }]}
          placeholder="Hoe wil je heten?"
          value={username}
          onChangeText={(text) => setUsername(text)}
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
        />

        <Text style={[styles.label, { color: theme.muted }]}>E-MAIL</Text>
        <TextInput
          style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background }]}
          placeholder="naam@voorbeeld.be"
          value={email}
          onChangeText={(text) => setEmail(text)}
          autoCapitalize="none"
          keyboardType="email-address"
          autoCorrect={false}
          spellCheck={false}
          textContentType="emailAddress"
        />

        <Text style={[styles.label, { color: theme.muted }]}>WACHTWOORD</Text>
        <TextInput
          style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background }]}
          placeholder="Minstens 6 tekens"
          value={password}
          onChangeText={(text) => setPassword(text)}
          secureTextEntry
        />

        {error && <Text style={styles.error}>{error}</Text>}

        <Pressable
          style={[styles.button, { backgroundColor: theme.primary, opacity: busy ? 0.6 : 1 }]}
          onPress={handleRegister}
        >
          <Text style={[styles.buttonText, { color: theme.onPrimary }]}>{busy ? "Bezig..." : "Registreren"}</Text>
        </Pressable>
      </View>

      <Link href="/login" style={[styles.link, { color: theme.muted }]}>
        Al een account? <Text style={{ color: theme.primary, fontWeight: "600" }}>Log in</Text>
      </Link>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  title: {
    fontSize: 34,
    fontWeight: "700",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    marginTop: 4,
    marginBottom: 28,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 1,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    marginBottom: 16,
  },
  error: {
    color: "#C0392B",
    marginBottom: 12,
  },
  button: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 4,
  },
  buttonText: {
    fontSize: 17,
    fontWeight: "600",
  },
  link: {
    textAlign: "center",
    marginTop: 24,
    fontSize: 15,
  },
});

export default RegisterScreen;