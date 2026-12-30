import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { useLocalSearchParams } from "expo-router";
import { useContext, useEffect, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CollectionItem from "../../components/CollectionItem";
import CollectionTabs from "../../components/CollectionTabs";
import { CollectionContext } from "../../context/CollectionContext";
import { ThemeContext } from "../../context/ThemeContext";
import { useFetch } from "../../hooks/useFetch";
import { Album, CollectionTab } from "../../types";

const CollectionScreen = () => {
  const { data: albums, loading, error } = useFetch<Album[]>(process.env.EXPO_PUBLIC_ALBUMS_URL!);
  const { items, toggleFavorite, removeItem } = useContext(CollectionContext);
  const { theme } = useContext(ThemeContext);
  const [activeTab, setActiveTab] = useState<CollectionTab>("owned");

  //Kom je van Profiel met params: { tab: "favorites" }? Dan die tab openen
  const { tab } = useLocalSearchParams<{ tab?: CollectionTab }>();

  useEffect(() => {
    if (tab) setActiveTab(tab);
  }, [tab]);

  const getAlbum = (id: number) => albums?.find((a) => a.id === id);

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator color={theme.primary} />
      </View>
    );
  }

  if (error) {

    return (

      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.text }}>Fout: {error.message}</Text>
      </View>

    );
  }

  //Favorieten kunnen zowel in verzameling als op verlanglijst staan
  const visibleItems = items.filter((item) =>
    activeTab === "favorites" ? item.is_favorite : item.status === activeTab
  );

  //bevestiging vragen, pas bij "Verwijder" echt verwijderen
  const confirmRemove = (album: Album) => {
    Alert.alert("Album verwijderen?", `Wil je "${album.title}" uit je kast verwijderen?`, [
      { text: "Annuleer", style: "cancel" },
      { text: "Verwijder", style: "destructive", onPress: () => removeItem(album.id) },
    ]);
  };

  const exportList = async () => {
    const rows = visibleItems
      .map((item) => {
        const album = getAlbum(item.album_id);
        return album ? `<li>${album.title} - ${album.artist_name} (${album.release_year})</li>` : "";
      })
      .join("");
    const title =
      activeTab === "owned" ? "Mijn verzameling" : activeTab === "wishlist" ? "Mijn verlanglijst" : "Mijn favorieten";
    const html = `<html><body><h1>${title}</h1><ul>${rows}</ul></body></html>`;

    const { uri } = await Print.printToFileAsync({ html });
    await Sharing.shareAsync(uri, { mimeType: "application/pdf" });
  };

  return (

    <SafeAreaView style={[styles.screen, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Mijn Kast</Text>
        <Pressable style={[styles.pdfButton, { backgroundColor: theme.card, borderColor: theme.border }]} onPress={exportList}>
          <Text style={[styles.pdfText, { color: theme.text }]}>Exporteer PDF</Text>
        </Pressable>
      </View>

      <View style={styles.content}>
        <CollectionTabs activeTab={activeTab} onChange={setActiveTab} />
      </View>

      <FlatList
        data={visibleItems}
        keyExtractor={(item) => item.album_id.toString()}
        contentContainerStyle={[styles.content, styles.list]}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: theme.muted }]}>
            {activeTab === "owned"
              ? "Je verzameling is nog leeg."
              : activeTab === "wishlist"
                ? "Je verlanglijst is nog leeg."
                : "Je hebt nog geen favorieten. Tik op ♡ bij een album."}
          </Text>
        }
        renderItem={({ item }) => {
          const album = getAlbum(item.album_id);
          if (!album) return null;
          return (

            <CollectionItem
              album={album}
              isFavorite={item.is_favorite}
              onRemove={activeTab === "favorites" ? undefined : () => confirmRemove(album)}
              onToggleFavorite={() => toggleFavorite(album.id)}
              //geen vuilbakje hier, favorieten verwijderen maakt ni veel uit
            />
          );
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  title: {
    fontSize: 34,
    fontWeight: "700",
  },
  pdfButton: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  pdfText: {
    fontSize: 15,
    fontWeight: "600",
  },
  content: {
    paddingHorizontal: 20,
  },
  list: {
    paddingBottom: 120, 
  },
  empty: {
    fontSize: 15,
    marginTop: 8,
  },
});

export default CollectionScreen;