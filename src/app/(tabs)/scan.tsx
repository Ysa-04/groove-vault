import { BarcodeScanningResult, CameraView, useCameraPermissions } from "expo-camera";
import { router } from "expo-router";
import { useContext, useState } from "react";
import { ActivityIndicator, Alert, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ThemeContext } from "../../context/ThemeContext";
import { useFetch } from "../../hooks/useFetch";
import { Album } from "../../types";

const ScanScreen = () => {
  const { data: albums } = useFetch<Album[]>(process.env.EXPO_PUBLIC_ALBUMS_URL!);
  const { theme } = useContext(ThemeContext);
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState<boolean>(false);
  const [torch, setTorch] = useState<boolean>(false); //flashlight 
  const [manualCode, setManualCode] = useState<string>("");

  const searchBarcode = (code: string) => {
    if (code.trim() === "") return; //niets ingevuld
    const album = albums?.find((a) => a.barcode === code.trim());
    if (album) {
      router.push(`/album/${album.id}`);
    } else {
      Alert.alert("Niet gevonden", `Geen album gevonden voor barcode ${code}.`);
    }
  };

  const handleScan = (result: BarcodeScanningResult) => {
    if (scanned) return;
    setScanned(true);
    searchBarcode(result.data);
  };

  if (!permission) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator color={theme.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.background }]}>
      {/*automaticallyAdjustKeyboardInsets: het scherm schuift mee als het toetsenbord opent */}
      <ScrollView
        contentContainerStyle={styles.content}
        automaticallyAdjustKeyboardInsets
      >
        <Text style={[styles.title, { color: theme.text }]}>Scan</Text>

        {permission.granted ? (
          <View>
            {/* CameraView geen kinderen: kader-hoekjes liggen er los bovenop (absolute) */}
            <View style={styles.cameraBox}>
              <CameraView
                style={styles.camera}
                facing="back"
                enableTorch={torch}
                barcodeScannerSettings={{ barcodeTypes: ["ean13", "ean8", "upc_a", "upc_e"] }}
                onBarcodeScanned={scanned ? undefined : handleScan}
              />
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
              <Text style={styles.hint}>Lijn de barcode uit</Text>
            </View>

            <View style={styles.row}>
              <Pressable
                style={[styles.outlineButton, { backgroundColor: theme.card, borderColor: theme.border }]}
                onPress={() => setTorch((previous) => !previous)}
              >
                <Text style={[styles.outlineText, { color: theme.text }]}>{torch ? "🔦  Zaklamp uit" : "🔦  Zaklamp aan"}</Text>
              </Pressable>
              {scanned && (
                <Pressable
                  style={[styles.outlineButton, { backgroundColor: theme.card, borderColor: theme.border }]}
                  onPress={() => setScanned(false)}
                >
                  <Text style={[styles.outlineText, { color: theme.text }]}>↻  Opnieuw</Text>
                </Pressable>
              )}
            </View>
          </View>
        ) : (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={styles.cardIcon}>📷</Text>
            {permission.canAskAgain ? (
              //Nog niet gevraagd, of iOS mag het nog eens vragen
              <>
                <Text style={[styles.cardText, { color: theme.text }]}>
                  We hebben toegang tot je camera nodig om barcodes te scannen.
                </Text>
                <Pressable style={[styles.button, { backgroundColor: theme.primary }]} onPress={requestPermission}>
                  <Text style={[styles.buttonText, { color: theme.onPrimary }]}>Geef toegang</Text>
                </Pressable>
              </>
            ) : (
              //Eerder geweigerd: iOS toont de vraag niet opnieuw, dus doorsturen naar Instellingen
              <>
                <Text style={[styles.cardText, { color: theme.text }]}>
                  Je hebt de camera geweigerd. Zet de toegang aan in Instellingen, of zoek hieronder op barcode.
                </Text>
                <Pressable style={[styles.button, { backgroundColor: theme.primary }]} onPress={() => Linking.openSettings()}>
                  <Text style={[styles.buttonText, { color: theme.onPrimary }]}>Open instellingen</Text>
                </Pressable>
              </>
            )}
          </View>
        )}

        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.label, { color: theme.muted }]}>OF VOEG HANDMATIG TOE</Text>
          <TextInput
            style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background }]}
            placeholder="Barcode, bv. 093624775522"
            keyboardType="number-pad"
            value={manualCode}
            onChangeText={(text) => setManualCode(text)}
          />
          <Pressable
            style={[styles.button, { backgroundColor: theme.primary, opacity: manualCode.trim() === "" ? 0.5 : 1 }]}
            onPress={() => searchBarcode(manualCode)}
          >
            <Text style={[styles.buttonText, { color: theme.onPrimary }]}>Zoek</Text>
          </Pressable>
        </View>
      </ScrollView>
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
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 120, 
  },
  title: {
    fontSize: 34,
    fontWeight: "700",
    marginBottom: 16,
  },
  cameraBox: {
    height: 320,
    borderRadius: 20,
    overflow: "hidden", // camera volgt de afgeronde hoeken
    backgroundColor: "#000",
  },
  camera: {
    flex: 1,
  },
  corner: {
    position: "absolute",
    width: 36,
    height: 36,
    borderColor: "#FFFFFF",
  },
  topLeft: { top: 40, left: 40, borderTopWidth: 4, borderLeftWidth: 4, borderTopLeftRadius: 10 },
  topRight: { top: 40, right: 40, borderTopWidth: 4, borderRightWidth: 4, borderTopRightRadius: 10 },
  bottomLeft: { bottom: 40, left: 40, borderBottomWidth: 4, borderLeftWidth: 4, borderBottomLeftRadius: 10 },
  bottomRight: { bottom: 40, right: 40, borderBottomWidth: 4, borderRightWidth: 4, borderBottomRightRadius: 10 },
  hint: {
    position: "absolute",
    bottom: 12,
    alignSelf: "center",
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  row: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },
  outlineButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 11,
    alignItems: "center",
  },
  outlineText: {
    fontSize: 15,
    fontWeight: "600",
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    marginTop: 16,
  },
  cardIcon: {
    fontSize: 40,
    textAlign: "center",
    marginBottom: 8,
  },
  cardText: {
    fontSize: 15,
    lineHeight: 21,
    textAlign: "center",
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 1,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
  },
  button: {
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 14,
  },
  buttonText: {
    fontSize: 17,
    fontWeight: "600",
  },
});

export default ScanScreen;