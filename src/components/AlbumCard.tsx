import { Link } from "expo-router";
import { useContext } from "react";
import { Image, Pressable, StyleSheet, Text } from "react-native";
import { ThemeContext } from "../context/ThemeContext";
import { Album } from "../types";

interface AlbumCardProps {
  album: Album;
}

const AlbumCard = ({ album }: AlbumCardProps) => {
  const { theme } = useContext(ThemeContext);

  return (
    <Link href={`/album/${album.id}`} asChild>
      <Pressable style={styles.card}>
        <Image source={{ uri: album.cover_url }} style={[styles.cover, { backgroundColor: theme.border }]} />
        <Text style={[styles.title, { color: theme.text }]}>
          {album.title}
        </Text>
        <Text style={[styles.artist, { color: theme.muted }]}>
          {album.artist_name}
        </Text>
      </Pressable>
    </Link>
  );
};

const styles = StyleSheet.create({
  card: {
    width: 140,
    marginRight: 14,
  },
  cover: {
    width: 140,
    height: 140,
    borderRadius: 12,
    marginBottom: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
  },
  artist: {
    fontSize: 13,
    marginTop: 2,
  },
});

export default AlbumCard;