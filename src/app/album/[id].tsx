import { Link, Stack, useLocalSearchParams } from "expo-router";
import { useContext, useEffect, useState } from "react";
import {ActivityIndicator, Alert,FlatList, Image, KeyboardAvoidingView,Pressable,StyleSheet, Text, View} from "react-native";
import ReviewForm from "../../components/ReviewForm";
import ReviewItem from "../../components/ReviewItem";
import { AuthContext } from "../../context/AuthContext";
import { CollectionContext } from "../../context/CollectionContext";
import { RecentlyViewedContext } from "../../context/RecentlyViewedContext";
import { ThemeContext } from "../../context/ThemeContext";
import { useFetch } from "../../hooks/useFetch";
import { supabase } from "../../lib/supabase";
import { Album, Review } from "../../types";

const AlbumDetailScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: albums, loading, error } = useFetch<Album[]>(process.env.EXPO_PUBLIC_ALBUMS_URL!);
  const { getItem, setStatus, toggleFavorite } = useContext(CollectionContext);
  const { addRecent } = useContext(RecentlyViewedContext);
  const { session } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);
  const [reviews, setReviews] = useState<Review[]>([]);

  //Album bewaren als "recent bekeken", elke keer wanneer album bekijken
  useEffect(() => {
    addRecent(Number(id));
  }, [id]);

  //Reviews van album ophalen, met naam & profielfoto user
  useEffect(() => {
    const loadReviews = async () => {
      const { data, error } = await supabase
        .from("reviews")
        .select("*, profiles(username, avatar_url)")
        .eq("album_id", Number(id))
        .order("created_at", { ascending: false });
      if (error) {
        Alert.alert("Error", "Kon de reviews niet inladen.");
        return;
      }
      setReviews(data);
    };
    loadReviews();
  }, [id]);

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

  const album = albums?.find((a) => a.id === Number(id));
  if (!album) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.text }}>Album niet gevonden.</Text>
      </View>
    );
  }

  const userItem = getItem(album.id);

  //Nieuwe review opslaan in Supabase en bovenaan de lijst zetten
  const addReview = async (text: string, rating: number, photoUri: string | null) => {
    if (!session) return;
    const { data, error } = await supabase
      .from("reviews")
      .insert({ user_id: session.user.id, album_id: album.id, rating, text, photo_url: photoUri })
      .select("*, profiles(username, avatar_url)")
      .single();
    if (error) {
      Alert.alert("Error", "Kon je review niet opslaan.");
      return;
    }
    setReviews([data, ...reviews]);
  };

  //Eigen review verwijderen: eerst bevestiging, dan uit Supabase en uit de lijst
  const confirmDeleteReview = (review: Review) => {
    Alert.alert("Review verwijderen?", "Je review wordt definitief verwijderd.", [
      { text: "Annuleer", style: "cancel" },
      {
        text: "Verwijder",
        style: "destructive",
        onPress: async () => {
          const { error } = await supabase.from("reviews").delete().eq("id", review.id);
          if (error) {
            Alert.alert("Error", "Kon je review niet verwijderen.");
            return;
          }
          setReviews(reviews.filter((r) => r.id !== review.id));
        },
      },
    ]);
  };

  const isOwned = userItem?.status === "owned";
  const isWishlist = userItem?.status === "wishlist";

  return (
    //toetsenbord mag het reviewveld niet bedekken
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: theme.background }]}
      behavior="padding"
      keyboardVerticalOffset={100}
    >
      <Stack.Screen options={{ title: album.title }} />

      <FlatList
        data={reviews}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View>
            <Image source={{ uri: album.cover_url }} style={[styles.cover, { backgroundColor: theme.border }]} />
            <Text style={[styles.title, { color: theme.text }]}>{album.title}</Text>
            <Link href={`/artist/${album.artist_id}`} asChild>
              <Pressable>
                <Text style={[styles.artist, { color: theme.primary }]}>{album.artist_name}</Text>
              </Pressable>
            </Link>

            {/* Info als kleine labels */}
            <View style={styles.chips}>
              <View style={[styles.chip, { backgroundColor: theme.primarySoft }]}>
                <Text style={[styles.chipText, { color: theme.primary }]}>{album.release_date ?? album.release_year}</Text>
              </View>
              <View style={[styles.chip, { backgroundColor: theme.primarySoft }]}>
                <Text style={[styles.chipText, { color: theme.primary }]}>{album.type}</Text>
              </View>
              <View style={[styles.chip, { backgroundColor: theme.primarySoft }]}>
                <Text style={[styles.chipText, { color: theme.primary }]}>{album.label}</Text>
              </View>
            </View>
            <Text style={[styles.barcode, { color: theme.muted }]}>Barcode: {album.barcode}</Text>

            {/*Knoppen: actieve keuze paars */}
            <View style={styles.actions}>
              <Pressable
                style={[
                  styles.actionButton,
                  isOwned
                    ? { backgroundColor: theme.primary, borderColor: theme.primary }
                    : { backgroundColor: theme.card, borderColor: theme.border },
                ]}
                onPress={() => setStatus(album.id, "owned")}
              >
                <Text style={[styles.actionText, { color: isOwned ? theme.onPrimary : theme.text }]}>
                  {isOwned ? "✓ In collectie" : "+ Collectie"}
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.actionButton,
                  isWishlist
                    ? { backgroundColor: theme.primary, borderColor: theme.primary }
                    : { backgroundColor: theme.card, borderColor: theme.border },
                ]}
                onPress={() => setStatus(album.id, "wishlist")}
              >
                <Text style={[styles.actionText, { color: isWishlist ? theme.onPrimary : theme.text }]}>
                  {isWishlist ? "✓ Verlanglijst" : "+ Verlanglijst"}
                </Text>
              </Pressable>

              <Pressable
                style={[styles.heartButton, { backgroundColor: theme.card, borderColor: theme.border }]}
                onPress={() => toggleFavorite(album.id)}
              >
                <Text style={[styles.heart, { color: theme.primary }]}>{userItem?.is_favorite ? "♥" : "♡"}</Text>
              </Pressable>

            </View>

            <ReviewForm onSubmit={addReview} />

            <Text style={[styles.sectionTitle, { color: theme.text }]}>Reviews</Text>
          </View>
        }
        ListEmptyComponent={<Text style={{ color: theme.muted }}>Nog geen reviews.</Text>}
        renderItem={({ item }) => (
          <ReviewItem
            review={item}
            //Alleen bij je eigen review onDelete, verschijnt verwijderknop
            onDelete={item.user_id === session?.user.id ? () => confirmDeleteReview(item) : undefined}
          />
        )}
      />
    </KeyboardAvoidingView>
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
  content: {
    padding: 20,
    paddingBottom: 60,
  },
  cover: {
    width: 240,
    height: 240,
    borderRadius: 18,
    alignSelf: "center",
    marginBottom: 18,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    textAlign: "center",
  },
  artist: {
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
    marginTop: 4,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    marginTop: 14,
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
  barcode: {
    fontSize: 13,
    textAlign: "center",
    marginTop: 8,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 20,
  },
  actionButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: "center",
  },
  actionText: {
    fontSize: 15,
    fontWeight: "600",
  },
  heartButton: {
    width: 50,
    borderWidth: 1,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  heart: {
    fontSize: 22,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "700",
    marginTop: 28,
    marginBottom: 12,
  },
});

export default AlbumDetailScreen;