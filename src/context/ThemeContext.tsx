import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import { Alert } from "react-native";

interface Theme {
  background: string;
  card: string;
  text: string;
  muted: string; 
  border: string;
  primary: string; 
  onPrimary: string; 
  primarySoft: string; 
  star: string;
}

const lightTheme: Theme = {
  background: "#F8F5F0",
  card: "#FFFFFF",
  text: "#2A2420",
  muted: "#8A8079",
  border: "#E8E2DA",
  primary: "#4B2A6B", 
  onPrimary: "#FFFFFF",
  primarySoft: "#EDE6F3",
  star: "#C9A13B",
};

const darkTheme: Theme = {
  background: "#151218",
  card: "#221D27",
  text: "#F3EFF6",
  muted: "#A79FAE",
  border: "#342D3B",
  primary: "#C9A7F0",
  onPrimary: "#1E1526",
  primarySoft: "#3A2E47",
  star: "#D9B44A",
};


interface IThemeContext {
  darkMode: boolean;
  theme: Theme;
  toggleDarkMode: () => void;
}

export const ThemeContext = React.createContext<IThemeContext>({
  darkMode: false,
  theme: lightTheme,
  toggleDarkMode: () => {},
});

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  // opgeslagen data bij opstarten laden
  useEffect(() => {
    const loadData = async () => {
      try {
        const value = await AsyncStorage.getItem("darkMode");
        console.log("darkmode");
        setDarkMode(value === "true");

      } catch (error) {
        Alert.alert("Error", "Kon de instelling niet inladen.");

        
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    if (loading) return;

    const saveData = async () => {
      try {
        await AsyncStorage.setItem("darkMode", darkMode ? "true" : "false");
      } catch (error) {
        Alert.alert("Error", "Kon de instelling niet opslaan.");
      }
    };

    saveData();
  }, [darkMode, loading]);

  const toggleDarkMode = () => setDarkMode((previousState) => !previousState);


  const theme = darkMode ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={{ darkMode, theme, toggleDarkMode }}>
      {children}
    </ThemeContext.Provider>
  );
};