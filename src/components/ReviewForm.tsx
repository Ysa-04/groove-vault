import { useContext, useState } from "react";
import { Image, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { ThemeContext } from "../context/ThemeContext";
import { pickFromLibrary, takePhoto } from "../lib/photo";
import StarRating from "./StarRating";

interface ReviewFormProps {
  onSubmit: (text: string, rating: number, photoUri: string | null) => void;
}

const ReviewForm = ({ onSubmit }: ReviewFormProps) => {
  const { theme } = useContext(ThemeContext);
  const [text, setText] = useState<string>("");
  const [rating, setRating] = useState<number>(0);
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  const choosePhoto = async () => {
    const uri = await pickFromLibrary(false);
    if (uri) setPhotoUri(uri);
  };

  const makePhoto = async () => {
    const uri = await takePhoto(false);
    if (uri) setPhotoUri(uri);
  };

  const submit = () => {
    if (rating === 0 || text.trim() === "") return;
    onSubmit(text.trim(), rating, photoUri);
    setText("");
    setRating(0);
    setPhotoUri(null);
  };

  //Pas klikbaar als er sterren en tekst zijn
  const canSubmit = rating > 0 && text.trim() !== "";

  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <Text style={[styles.label, { color: theme.muted }]}>JOUW REVIEW</Text>
      <StarRating rating={rating} onChange={setRating} />

      <TextInput
        style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background }]}
        placeholder="Wat vind je van dit album?"
        value={text}
        onChangeText={(value) => setText(value)}
      />

      <View style={styles.photoRow}>
        <Pressable style={[styles.outlineButton, { borderColor: theme.border }]} onPress={choosePhoto}>
          <Text style={[styles.outlineText, { color: theme.text }]}>🖼  Galerij</Text>
        </Pressable>
        <Pressable style={[styles.outlineButton, { borderColor: theme.border }]} onPress={makePhoto}>
          <Text style={[styles.outlineText, { color: theme.text }]}>📷  Foto maken</Text>
        </Pressable>
      </View>

      {photoUri && (
        <View style={styles.preview}>
          <Image source={{ uri: photoUri }} style={styles.previewImage} />
          <Pressable onPress={() => setPhotoUri(null)}>
            <Text style={{ color: theme.muted }}>Foto verwijderen</Text>
          </Pressable>
        </View>
      )}

      <Pressable
        style={[styles.button, { backgroundColor: theme.primary, opacity: canSubmit ? 1 : 0.5 }]}
        onPress={submit}
      >
        <Text style={[styles.buttonText, { color: theme.onPrimary }]}>Review plaatsen</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    marginTop: 24,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 1,
    textAlign: "center",
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    fontSize: 16,
    marginTop: 16,
  },
  photoRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },
  outlineButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 10,
    alignItems: "center",
  },
  outlineText: {
    fontSize: 15,
    fontWeight: "500",
  },
  preview: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 12,
  },
  previewImage: {
    width: 64,
    height: 64,
    borderRadius: 10,
  },
  button: {
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 16,
  },
  buttonText: {
    fontSize: 17,
    fontWeight: "600",
  },
});

export default ReviewForm;