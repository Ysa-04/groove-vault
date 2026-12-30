import { Link } from "expo-router";
import { useContext, useEffect, useState } from "react";
import {  ActivityIndicator, Alert,FlatList,Pressable, ScrollView, StyleSheet,Text, TextInput,View,} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AlbumCard from "../../components/AlbumCard";
import AlbumListItem from "../../components/AlbumListItem";
import ArtistCard from "../../components/ArtistCard";
import ReviewItem from "../../components/ReviewItem";
import { RecentlyViewedContext } from "../../context/RecentlyViewedContext";
import { ThemeContext } from "../../context/ThemeContext";
import { useFetch } from "../../hooks/useFetch";
import { supabase } from "../../lib/supabase";
import { Album, Artist, Review } from "../../types";

const HomeScreen = () => {
  const { data: artists, loading, error } = useFetch<Artist[]>(process.env.EXPO_PUBLIC_ARTISTS_URL!);
  const { data: albums } = useFetch<Album[]>(process.env.EXPO_PUBLIC_ALBUMS_URL!);
  const { recentIds } = useContext(RecentlyViewedContext);
  const { theme } = useContext(ThemeContext);
  const [search, setSearch] = useState<string>("");
  const [recentReviews, setRecentReviews] = useState<Review[]>([]);

  //5 nieuwste reviews van alle gebruikers 
  useEffect(() => {
    const loadReviews = async () => {
      const { data, error } = await supabase
        .from("reviews")
        .select("*, profiles(username, avatar_url)")
        .order("created_at", { ascending: false })
        .limit(5);
      if (error) {
        Alert.alert("Error", "Kon de recente reviews niet inladen.");
        return;
      }
      setRecentReviews(data);
    };
    loadReviews();
  }, []);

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

  const searchedItem = search.trim().toLowerCase();
  const searchResults: Album[] =
    searchedItem === ""
      ? []
      : (albums ?? []).filter(
          (album) => album.title.toLowerCase().includes(searchedItem) || album.artist_name.toLowerCase().includes(searchedItem)
        );

  //10 nieuwste releases
  const popularAlbums = [...(albums ?? [])].sort((a, b) => b.release_year - a.release_year).slice(0, 10);

  //opgeslagen ids omzetten naar albums, in zelfde volgorde
  const recentAlbums: Album[] = [];

  recentIds.forEach((id) => {
    const album = albums?.find((a) => a.id === id);
    if (album) recentAlbums.push(album);

  });

  return (

    <SafeAreaView style={[styles.screen, { backgroundColor: theme.background }]}>

      <View style={styles.header}>

        <Text style={[styles.appTitle, { color: theme.text }]}>GrooveVault</Text>

        <TextInput
          style={[styles.search, { backgroundColor: theme.card, borderColor: theme.border, color: theme.text }]}
          placeholder="🔍  Zoek een album of artiest..."
          value={search}
          onChangeText={(text) => setSearch(text)}
          autoCorrect={false}
        />

      </View>

      {searchedItem !== "" ? (
        //Zoekresultaten
        <FlatList
          data={searchResults}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.content}
          ListEmptyComponent={<Text style={[styles.empty, { color: theme.muted }]}>Geen resultaten gevonden.</Text>}
          renderItem={({ item }) => <AlbumListItem album={item} subtitle={item.artist_name} />}
        />
      ) : (

        <ScrollView contentContainerStyle={styles.content}>

          <Text style={[styles.sectionTitle, { color: theme.text }]}>Artiesten</Text>

          <FlatList
            data={artists ?? []}
            horizontal
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => <ArtistCard artist={item} />}
          />

          <Text style={[styles.sectionTitle, { color: theme.text }]}>Populaire releases</Text>

          <FlatList
            data={popularAlbums}
            horizontal
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => <AlbumCard album={item} />}
          />

          <Text style={[styles.sectionTitle, { color: theme.text }]}>Recent bekeken</Text>

          <FlatList
            data={recentAlbums}
            horizontal
            keyExtractor={(item) => item.id.toString()}
            ListEmptyComponent={<Text style={[styles.empty, { color: theme.muted }]}>Je hebt nog geen albums bekeken.</Text>}
            renderItem={({ item }) => <AlbumCard album={item} />}
          />

          <Text style={[styles.sectionTitle, { color: theme.text }]}>Recente reviews</Text>
          {/*Met map ipv van FlatList: verticale FlatList niet in ScrollView */}
          {recentReviews.length === 0 && <Text style={[styles.empty, { color: theme.muted }]}>Nog geen reviews.</Text>}
          {recentReviews.map((review) => (
            <Link key={review.id} href={`/album/${review.album_id}`} asChild>
              <Pressable>
                <ReviewItem review={review} albumTitle={albums?.find((a) => a.id === review.album_id)?.title} />
              </Pressable>
            </Link>
          ))}
        </ScrollView>
      )}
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
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  appTitle: {
    fontSize: 34,
    fontWeight: "700",
    marginBottom: 12,
  },
  search: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 120, 
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "700",
    marginTop: 20,
    marginBottom: 12,
  },
  empty: {
    fontSize: 15,
  },
});

export default HomeScreen;