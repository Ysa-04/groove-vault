import { Stack, useLocalSearchParams } from "expo-router";
import { useContext } from "react";
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from "react-native";
import AlbumListItem from "../../components/AlbumListItem";
import { CollectionContext } from "../../context/CollectionContext";
import { ThemeContext } from "../../context/ThemeContext";
import { useFetch } from "../../hooks/useFetch";
import { Album, Artist } from "../../types";

const ArtistDetailScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: artists, loading, error } = useFetch<Artist[]>(process.env.EXPO_PUBLIC_ARTISTS_URL!);
  const { data: albums } = useFetch<Album[]>(process.env.EXPO_PUBLIC_ALBUMS_URL!);
  const { getItem } = useContext(CollectionContext);
  const { theme } = useContext(ThemeContext);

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

  const artist = artists?.find((a) => a.id === Number(id));
  if (!artist) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.text }}>Artiest niet gevonden.</Text>
      </View>
    );
  }

  const artistAlbums = (albums ?? []).filter((a) => a.artist_id === artist.id);
  const ownedAlbums = artistAlbums.filter((a) => getItem(a.id)?.status === "owned");
  const missingAlbums = artistAlbums.filter((a) => getItem(a.id)?.status !== "owned");

  //balk hoeveel albums ge al hebt van de hoeveel:
  const progress = artistAlbums.length === 0 ? 0 : ownedAlbums.length / artistAlbums.length;

  const statusLabel = (album: Album) => {
    const status = getItem(album.id)?.status;
    if (status === "owned") return `${album.release_year} - ✓ Heb ik`;
    if (status === "wishlist") return `${album.release_year} - Op verlanglijst`;
    return `${album.release_year} - Nog niet in collectie`;
  };

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.content}
    >
      <Stack.Screen options={{ title: artist.name }} />

      <Image
        source={{ uri: artist.image_url }}
        style={[styles.image, { backgroundColor: theme.border, borderColor: theme.primary }]}
      />
      <Text style={[styles.name, { color: theme.text }]}>{artist.name}</Text>

      {/* Info als kleine labels */}
      <View style={styles.chips}>
        <View style={[styles.chip, { backgroundColor: theme.primarySoft }]}>
          <Text style={[styles.chipText, { color: theme.primary }]}>{artist.genre}</Text>
        </View>
        <View style={[styles.chip, { backgroundColor: theme.primarySoft }]}>
          <Text style={[styles.chipText, { color: theme.primary }]}>{artist.country}</Text>
        </View>
        <View style={[styles.chip, { backgroundColor: theme.primarySoft }]}>
          <Text style={[styles.chipText, { color: theme.primary }]}>Sinds {artist.active_since}</Text>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Text style={[styles.bio, { color: theme.text }]}>{artist.bio}</Text>
      </View>

      {/*Voortgang: hoeveel albums van deze artiest heb je?? */}
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Text style={[styles.progressText, { color: theme.text }]}>
          Je hebt {ownedAlbums.length} van de {artistAlbums.length} albums
        </Text>
        <View style={[styles.progressTrack, { backgroundColor: theme.primarySoft }]}>
          <View style={[styles.progressFill, { backgroundColor: theme.primary, flex: progress }]} />
        </View>
      </View>

      <Text style={[styles.sectionTitle, { color: theme.text }]}>Albums die je hebt</Text>
      {ownedAlbums.length === 0 && (
        <Text style={[styles.empty, { color: theme.muted }]}>Nog geen albums van deze artiest.</Text>
      )}
      {ownedAlbums.map((album) => (
        <AlbumListItem key={album.id} album={album} subtitle={statusLabel(album)} />
      ))}

      <Text style={[styles.sectionTitle, { color: theme.text }]}>Albums die je nog zoekt</Text>
      {missingAlbums.length === 0 && <Text style={[styles.empty, { color: theme.muted }]}>Je hebt alles! 🎉</Text>}
      {missingAlbums.map((album) => (
        <AlbumListItem key={album.id} album={album} subtitle={statusLabel(album)} />
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    padding: 20,
    paddingBottom: 60,
  },
  image: {
    width: 150,
    height: 150,
    borderRadius: 75, 
    borderWidth: 3,
    alignSelf: "center",
    marginBottom: 16,
  },
  name: {
    fontSize: 30,
    fontWeight: "700",
    textAlign: "center",
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    marginTop: 12,
  },
  chip: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginTop: 16,
  },
  bio: {
    fontSize: 15,
    lineHeight: 22,
  },
  progressText: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 10,
  },
  progressTrack: {
    flexDirection: "row", 
    height: 10,
    borderRadius: 5,
    overflow: "hidden",
  },
  progressFill: {
    height: 10,
    borderRadius: 5,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "700",
    marginTop: 26,
    marginBottom: 12,
  },
  empty: {
    fontSize: 15,
  },
});

export default ArtistDetailScreen;