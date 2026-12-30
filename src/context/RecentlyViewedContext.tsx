import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import { Alert } from "react-native";

interface IRecentlyViewedContext {
  recentIds: number[];
  addRecent: (albumId: number) => void;
}

export const RecentlyViewedContext = React.createContext<IRecentlyViewedContext>({
  recentIds: [],
  addRecent: (albumId: number) => {},
});

export const RecentlyViewedProvider = ({ children }: { children: React.ReactNode }) => {
  const [recentIds, setRecentIds] = useState<number[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const value = await AsyncStorage.getItem("recentlyViewed");
        if (value !== null) {
          setRecentIds(JSON.parse(value));
        }
      } catch (error) {
        Alert.alert("Error", "Kon recent bekeken albums niet inladen.");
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
        await AsyncStorage.setItem("recentlyViewed", JSON.stringify(recentIds));
      } catch (error) {
        Alert.alert("Error", "Kon recent bekeken albums niet opslaan.");
      }
    };
    saveData();
  }, [recentIds, loading]);

  //max 3
  const addRecent = (albumId: number) => {
    setRecentIds((prev) => [albumId, ...prev.filter((id) => id !== albumId)].slice(0, 3));
    console.log("Recent bekeken geladen");
  };

  return (
    <RecentlyViewedContext.Provider value={{ recentIds, addRecent }}>{children}</RecentlyViewedContext.Provider>
  );
};