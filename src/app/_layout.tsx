import { Stack } from "expo-router";
import { useContext } from "react";
import { ActivityIndicator } from "react-native";
import AuthProvider, { AuthContext } from "../context/AuthContext";
import { CollectionProvider } from "../context/CollectionContext";
import { RecentlyViewedProvider } from "../context/RecentlyViewedContext";
import { ThemeContext, ThemeProvider } from "../context/ThemeContext";

// Apart component, useContext werkt alleen binnen de AuthProvider
const RootNavigator = () => {
  const { session, loading } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);

  if (loading) return <ActivityIndicator />;

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: theme.background },
        headerTintColor: theme.text,
      }}
    >
      {/* Niet ingelogd: alleen inloggen en registreren */}
      <Stack.Protected guard={session === null}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="register" options={{ title: "" }} />
      </Stack.Protected>

      {/* Ingelogd: de rest van de app */}
      <Stack.Protected guard={session !== null}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="album/[id]" options={{ title: "Album" }} />
        <Stack.Screen name="artist/[id]" options={{ title: "Artiest" }} />
      </Stack.Protected>
    </Stack>
  );
};

const RootLayout = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CollectionProvider>
          <RecentlyViewedProvider>
            <RootNavigator />
          </RecentlyViewedProvider>
        </CollectionProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default RootLayout;