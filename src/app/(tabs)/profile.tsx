import AsyncStorage from "@react-native-async-storage/async-storage";
import { Link } from "expo-router";
import { useContext, useEffect, useState } from "react";
import { Alert, Image, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthContext } from "../../context/AuthContext";
import { CollectionContext } from "../../context/CollectionContext";
import { ThemeContext } from "../../context/ThemeContext";
import { pickFromLibrary, takePhoto } from "../../lib/photo";

const ProfileScreen = () => {
  const { profile, signOut } = useContext(AuthContext);
  const { items } = useContext(CollectionContext);
  const { darkMode, toggleDarkMode, theme } = useContext(ThemeContext);
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  //elke gebruiker eigen plek in AsyncStorage
  const avatarKey = `avatar-${profile?.id}`;

  //opstarten (of als gebruiker inlogt): opgeslagen profielfoto inladen
  useEffect(() => {
    if (!profile) return;
    const loadData = async () => {
      try {
        const value = await AsyncStorage.getItem(avatarKey);
        setAvatarUri(value); //= null als er nog niets bewaard is
      } catch (error) {
        Alert.alert("Error", "Kon je profielfoto niet inladen.");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [profile?.id]);

  // nieuwe foto: opslaan (nadat ze ingeladen is)
  useEffect(() => {
    if (loading || avatarUri === null) return;
    const saveData = async () => {
      try {
        await AsyncStorage.setItem(avatarKey, avatarUri);
      } catch (error) {
        Alert.alert("Error", "Kon je profielfoto niet opslaan.");
      }
    };
    saveData();
  }, [avatarUri, loading]);

  const ownedCount = items.filter((i) => i.status === "owned").length;
  const wishlistCount = items.filter((i) => i.status === "wishlist").length;
  const favoriteCount = items.filter((i) => i.is_favorite).length;

  const chooseAvatar = async () => {
    const uri = await pickFromLibrary(true);
    if (uri) setAvatarUri(uri);
  };

  const takeAvatar = async () => {
    const uri = await takePhoto(true);
    if (uri) setAvatarUri(uri);
  };

  //eigen gekozen foto (uit AsyncStorage), anders de profielfoto uit Supabase (default profielfoto's in supabase gemaakt voor demo profiles)
  const shownAvatar = avatarUri ?? profile?.avatar_url ?? null;
  const username = profile?.username ?? "";


  //tab = welke tab van Mijn Kast opent als je op het kaartje tikt
  const stats = [
    { label: "Collectie", value: ownedCount, tab: "owned" },
    { label: "Verlanglijst", value: wishlistCount, tab: "wishlist" },
    { label: "Favorieten", value: favoriteCount, tab: "favorites" },
  ];

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: theme.text }]}>Profiel</Text>

        {shownAvatar ? (
          <Image source={{ uri: shownAvatar }} style={[styles.avatar, { borderColor: theme.primary }]} />
        ) : (
          //geen profielfoto: eerste letter van de gebruikersnaam
          <View style={[styles.avatar, styles.avatarEmpty, { borderColor: theme.primary, backgroundColor: theme.primarySoft }]}>
            <Text style={[styles.avatarLetter, { color: theme.primary }]}>{username.charAt(0).toUpperCase()}</Text>
          </View>
        )}
        <Text style={[styles.username, { color: theme.text }]}>{username}</Text>

        <View style={styles.row}>
          <Pressable style={[styles.outlineButton, { backgroundColor: theme.card, borderColor: theme.border }]} onPress={chooseAvatar}>
            <Text style={[styles.outlineText, { color: theme.text }]}>🖼  Galerij</Text>
          </Pressable>
          <Pressable style={[styles.outlineButton, { backgroundColor: theme.card, borderColor: theme.border }]} onPress={takeAvatar}>
            <Text style={[styles.outlineText, { color: theme.text }]}>📷  Foto maken</Text>
          </Pressable>
        </View>

        <View style={styles.statsRow}>
          {stats.map((stat) => (
            <Link key={stat.label} href={{ pathname: "/collection", params: { tab: stat.tab } }} asChild>
              <Pressable style={styles.statPress}>
                <View style={[styles.statCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <Text style={[styles.statValue, { color: theme.primary }]}>{stat.value}</Text>
                  <Text style={[styles.statLabel, { color: theme.muted }]}>{stat.label}</Text>
                </View>
              </Pressable>
            </Link>
          ))}
        </View>

        <Text style={[styles.sectionTitle, { color: theme.text }]}>Instellingen</Text>
        <View style={[styles.settingRow, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.settingText, { color: theme.text }]}>🌙  Donkere modus</Text>
          <Switch
            value={darkMode}
            onValueChange={toggleDarkMode}
          />
        </View>

        <Pressable style={[styles.logoutButton, { borderColor: theme.border, backgroundColor: theme.card }]} onPress={signOut}>
          <Text style={styles.logoutText}>Uitloggen</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 120,
  },
  title: {
    fontSize: 34,
    fontWeight: "700",
    marginBottom: 20,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    alignSelf: "center",
  },
  avatarEmpty: {
    alignItems: "center",
    justifyContent: "center",
  },
  avatarLetter: {
    fontSize: 44,
    fontWeight: "700",
  },
  username: {
    fontSize: 26,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 12,
  },
  row: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  outlineButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 11,
    alignItems: "center",
  },
  outlineText: {
    fontSize: 15,
    fontWeight: "600",
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 20,
  },
  statPress: {
    flex: 1, 
  },
  statCard: {
    borderWidth: 1,
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: "center",
  },
  statValue: {
    fontSize: 28,
    fontWeight: "700",
  },
  statLabel: {
    fontSize: 13,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "700",
    marginTop: 28,
    marginBottom: 12,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  settingText: {
    fontSize: 16,
    fontWeight: "500",
  },
  logoutButton: {
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 24,
  },
  logoutText: {
    color: "#C0392B",
    fontSize: 17,
    fontWeight: "600",
  },
});

export default ProfileScreen;