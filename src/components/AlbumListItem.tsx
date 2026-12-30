import { Link } from "expo-router";
import { useContext } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { ThemeContext } from "../context/ThemeContext";
import { Album } from "../types";

interface AlbumListItemProps {
  album: Album;
  subtitle: string;
}

const AlbumListItem = ({ album, subtitle }: AlbumListItemProps) => {
  const { theme } = useContext(ThemeContext);

  return (
    <Link href={`/album/${album.id}`} asChild>
      <Pressable style={styles.press}>
        <View style={[styles.row, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Image source={{ uri: album.cover_url }} style={[styles.cover, { backgroundColor: theme.border }]} />
          <View style={styles.info}>
            <Text style={[styles.title, { color: theme.text }]}>
              {album.title}
            </Text>
            <Text style={[styles.subtitle, { color: theme.muted }]}>
              {subtitle}
            </Text>
          </View>
        </View>
      </Pressable>
    </Link>
  );
};

const styles = StyleSheet.create({
  press: {
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  cover: {
    width: 56,
    height: 56,
    borderRadius: 8,
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
  },
  subtitle: {
    fontSize: 14,
    marginTop: 2,
  },
});

export default AlbumListItem;