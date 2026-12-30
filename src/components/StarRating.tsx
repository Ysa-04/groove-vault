import { useContext } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ThemeContext } from "../context/ThemeContext";

interface StarRatingProps {
  rating: number;
  onChange: (rating: number) => void;
}

const StarRating = ({ rating, onChange }: StarRatingProps) => {
  const { theme } = useContext(ThemeContext);

  return (
    <View style={styles.row}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Pressable key={star} onPress={() => onChange(star)}>
          <Text style={[styles.star, { color: theme.star }]}>{star <= rating ? "★" : "☆"}</Text>
        </Pressable>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  star: {
    fontSize: 36,
  },
});

export default StarRating;