import * as ImagePicker from "expo-image-picker";
import { Alert, Linking } from "react-native";

export const pickFromLibrary = async (square: boolean): Promise<string | null> => {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: square,
    aspect: [1, 1],
    quality: 0.7,
  });
  if (result.canceled) return null;
  return result.assets[0].uri;
};


export const takePhoto = async (square: boolean): Promise<string | null> => {
  const permission = await ImagePicker.requestCameraPermissionsAsync();

  if (!permission.granted) {
    if (permission.canAskAgain) {
      
      Alert.alert("Geen toegang", "Zonder toegang tot je camera kun je geen foto maken. Kies een foto uit je galerij.");
    } else {
      
      Alert.alert("Geen toegang", "Je hebt de camera geweigerd. Zet de toegang aan in Instellingen.", [
        { text: "Annuleer", style: "cancel" },
        { text: "Open instellingen", onPress: () => Linking.openSettings() },
      ]);
    }
    return null;
  }

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ["images"],
    allowsEditing: square,
    aspect: [1, 1],
    quality: 0.7,
  });
  if (result.canceled) return null;
  return result.assets[0].uri;
};