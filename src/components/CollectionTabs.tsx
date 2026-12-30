import { useContext } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ThemeContext } from "../context/ThemeContext";
import { CollectionTab } from "../types";

interface CollectionTabsProps {
  activeTab: CollectionTab;
  onChange: (tab: CollectionTab) => void;
}

const tabs: { status: CollectionTab; label: string }[] = [
  { status: "owned", label: "Verzameling" },
  { status: "wishlist", label: "Verlanglijst" },
  { status: "favorites", label: "♥ Favorieten" },
];

const CollectionTabs = ({ activeTab, onChange }: CollectionTabsProps) => {
  const { theme } = useContext(ThemeContext);

  return (
    <View style={styles.row}>
      {tabs.map((tab) => {
        const active = tab.status === activeTab;
        return (
          <Pressable
            key={tab.status}
            onPress={() => onChange(tab.status)}
            style={[
              styles.pill,
              active
                ? { backgroundColor: theme.primary, borderColor: theme.primary }
                : { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.label, { color: active ? theme.onPrimary : theme.text }]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap", 
    gap: 8,
    marginBottom: 16,
  },
  pill: {
    flexBasis: "40%",
    flexGrow: 1,
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 999, 
    paddingHorizontal: 6,
    paddingVertical: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
  },
});

export default CollectionTabs;