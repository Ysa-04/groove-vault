import { Link } from "expo-router";
import { useContext } from "react";
import { Image, Pressable, StyleSheet, Text } from "react-native";
import { ThemeContext } from "../context/ThemeContext";
import { Artist } from "../types";

interface ArtistCardProps {
  artist: Artist;
}

const ArtistCard = ({ artist }: ArtistCardProps) => {
  const { theme } = useContext(ThemeContext);

  return (
    <Link href={`/artist/${artist.id}`} asChild>
      <Pressable style={styles.card}>
        <Image
          source={{ uri: artist.image_url }}
          style={[styles.image, { backgroundColor: theme.border, borderColor: theme.primary }]}
        />
        <Text style={[styles.name, { color: theme.text }]}>
          {artist.name}
        </Text>
      </Pressable>
    </Link>
  );
};

const styles = StyleSheet.create({
  card: {
    width: 84,
    marginRight: 14,
    alignItems: "center",
  },
  image: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 2,
    marginBottom: 6,
  },
  name: {
    fontSize: 13,
    fontWeight: "500",
    textAlign: "center",
  },
});

export default ArtistCard;