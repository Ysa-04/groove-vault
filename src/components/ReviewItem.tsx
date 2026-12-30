import { useContext } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { ThemeContext } from "../context/ThemeContext";
import { Review } from "../types";

interface ReviewItemProps {
  review: Review;
  albumTitle?: string; //optioneel: Ontdek welk album bij review
  onDelete?: () => void; //optioneel: alleen bij eigen reviews
}

const ReviewItem = ({ review, albumTitle, onDelete }: ReviewItemProps) => {
  const { theme } = useContext(ThemeContext);
  const username = review.profiles?.username ?? "Onbekend";
  const avatarUrl = review.profiles?.avatar_url;

  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <View style={styles.header}>
        {avatarUrl ? (
          <Image source={{ uri: avatarUrl }} style={styles.avatar} />
        ) : (

          //Geen profielfoto: eerste letter van de gebruikersnaam
          <View style={[styles.avatar, styles.avatarEmpty, { backgroundColor: theme.primarySoft }]}>
            <Text style={{ color: theme.primary, fontWeight: "700" }}>{username.charAt(0).toUpperCase()}</Text>
          </View>

        )}
        <View style={styles.headerText}>
          
          <Text style={[styles.username, { color: theme.text }]}>{username}</Text>
          {albumTitle && (
            <Text style={[styles.album, { color: theme.muted }]}>
              {albumTitle}
            </Text>
          )}
        </View>
        <Text style={[styles.date, { color: theme.muted }]}>{review.created_at.slice(0, 10)}</Text>
      </View>

      <Text style={[styles.stars, { color: theme.star }]}>
        {"★".repeat(review.rating) + "☆".repeat(5 - review.rating)}
      </Text>
      <Text style={[styles.text, { color: theme.text }]}>{review.text}</Text>
      {review.photo_url && <Image source={{ uri: review.photo_url }} style={styles.photo} />}

      {/*enkel zichtbaar als onDelete is meegegeven (dus bij eigen review) */}
      {onDelete && (
        <Pressable style={styles.deleteButton} onPress={() => onDelete()}>
          <Text style={styles.deleteText}>🗑  Verwijder mijn review</Text>
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  avatarEmpty: {
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
    flex: 1,
    marginLeft: 10,
  },
  username: {
    fontSize: 15,
    fontWeight: "600",
  },
  album: {
    fontSize: 13,
    marginTop: 1,
  },
  date: {
    fontSize: 12,
  },
  stars: {
    fontSize: 18,
    marginBottom: 4,
  },
  text: {
    fontSize: 15,
    lineHeight: 21,
  },
  photo: {
    width: 120,
    height: 120,
    borderRadius: 10,
    marginTop: 10,
  },
  deleteButton: {
    alignSelf: "flex-start",
    marginTop: 10,
  },
  deleteText: {
    color: "#C0392B",
    fontSize: 14,
    fontWeight: "600",
  },
});

export default ReviewItem;