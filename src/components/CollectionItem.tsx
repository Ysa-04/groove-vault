import { Link } from "expo-router";
import { useContext } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { ThemeContext } from "../context/ThemeContext";
import { Album } from "../types";

interface CollectionItemProps {
  album: Album;
  isFavorite: boolean;
  onRemove?: () => void; //optioneel: bij fav geen verwijderknop
  onToggleFavorite: () => void;
}

const CollectionItem = ({ album, isFavorite, onRemove, onToggleFavorite }: CollectionItemProps) => {
  const { theme } = useContext(ThemeContext);

  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <Link href={`/album/${album.id}`} asChild>
        <Pressable style={styles.info}>
          <Image source={{ uri: album.cover_url }} style={[styles.cover, { backgroundColor: theme.border }]} />
          <View style={styles.text}>
            <Text style={[styles.title, { color: theme.text }]}>
              {album.title}
            </Text>

            <Text style={[styles.artist, { color: theme.muted }]}>
              {album.artist_name}
            </Text>
            
            <View style={[styles.badge, { backgroundColor: theme.primarySoft }]}>
              <Text style={[styles.badgeText, { color: theme.primary }]}>{album.release_year}</Text>
            </View>

          </View>
        </Pressable>
      </Link>

      <View style={styles.actions}>
        <Pressable style={styles.iconButton} onPress={() => onToggleFavorite()}>
          <Text style={[styles.icon, { color: theme.primary }]}>{isFavorite ? "♥" : "♡"}</Text>
        </Pressable>
        {/*alleen  prullenbak als onRemove */}
        {onRemove && (
          <Pressable style={styles.iconButton} onPress={() => onRemove()}>
            <Text style={styles.icon}>🗑</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  iconButton: {
    padding: 6, 
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 18,
    borderWidth: 1,
    padding: 12,
    marginBottom: 12,
  },
  info: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  cover: {
    width: 72,
    height: 72,
    borderRadius: 10,
  },
  text: {
    flex: 1,
    marginLeft: 14,
  },
  title: {
    fontSize: 17,
    fontWeight: "600",
  },
  artist: {
    fontSize: 15,
    marginTop: 2,
  },
  badge: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginTop: 6,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: "600",
  },
  actions: {
    alignItems: "center",
    gap: 14,
    marginLeft: 8,
  },
  icon: {
    fontSize: 22,
  },
});

export default CollectionItem;