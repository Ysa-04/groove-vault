import { Link } from "expo-router";
import { useContext, useState } from "react";
import {KeyboardAvoidingView,Pressable,StyleSheet,Text, TextInput, View} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";

const LoginScreen = () => {
  const { signIn } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<boolean>(false);

  const login = async () => {
    if (busy) return; 
    setBusy(true);
    setError(null);
    const message = await signIn(email.trim(), password);
    setError(message);
    setBusy(false);
    //geen router.replace nodig: layout stuurt door zodra je ingelogd bent
  };

  return (
   
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>

      <KeyboardAvoidingView
        style={styles.container}
        behavior="padding"
      >
        {/*Logo: een vinylplaat drie cirkels */}
        <View style={[styles.vinyl, { backgroundColor: theme.text }]}>
          <View style={[styles.vinylLabel, { backgroundColor: theme.primary }]}>
            <View style={[styles.vinylHole, { backgroundColor: theme.background }]} />
          </View>
        </View>

        <Text style={[styles.title, { color: theme.text }]}>GrooveVault</Text>
        <Text style={[styles.subtitle, { color: theme.muted }]}>Jouw vinyl- en cd-collectie, altijd bij je</Text>

        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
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
            placeholder="Je wachtwoord"
            value={password}
            onChangeText={(text) => setPassword(text)}
            secureTextEntry
          />

          {error && <Text style={styles.error}>{error}</Text>}

          <Pressable
            style={[styles.button, { backgroundColor: theme.primary, opacity: busy ? 0.6 : 1 }]}
            onPress={login}
          >
            <Text style={[styles.buttonText, { color: theme.onPrimary }]}>{busy ? "Bezig..." : "Inloggen"}</Text>
          </Pressable>
        </View>

        <Link href="/register" style={[styles.link, { color: theme.muted }]}>
          Nog geen account? <Text style={{ color: theme.primary, fontWeight: "600" }}>Registreer</Text>
        </Link>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  vinyl: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  vinylLabel: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  vinylHole: {
    width: 8,
    height: 8,
    borderRadius: 4,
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

export default LoginScreen;