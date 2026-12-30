import React, { useContext, useEffect, useState } from "react";
import { Alert } from "react-native";
import { supabase } from "../lib/supabase";
import { CollectionStatus, UserItem } from "../types";
import { AuthContext } from "./AuthContext";

interface ICollectionContext {
  items: UserItem[];
  getItem: (albumId: number) => UserItem | undefined;
  setStatus: (albumId: number, status: CollectionStatus) => void;
  toggleFavorite: (albumId: number) => void;
  removeItem: (albumId: number) => void;
}

export const CollectionContext = React.createContext<ICollectionContext>({
  items: [],
  getItem: (albumId: number) => undefined,
  setStatus: (albumId: number, status: CollectionStatus) => {},
  toggleFavorite: (albumId: number) => {},
  removeItem: (albumId: number) => {},
});


export const CollectionProvider = ({ children }: { children: React.ReactNode }) => {
  const { session } = useContext(AuthContext);
  const [items, setItems] = useState<UserItem[]>([]);

  const userId = session?.user.id;

  //inloggen (of wisselen user): collectie inladen uit Supabase
  useEffect(() => {

    if (!userId) {
      setItems([]);
      return;
    }

    const loadItems = async () => {
      const { data, error } = await supabase.from("user_collection").select("*").eq("user_id", userId);

      if (error) {
        Alert.alert("Error", "Kon collectie niet inladen.");
        return;
      }
      console.log("data geladen:", data.length, "albums");
      setItems(data);
    };
    loadItems();
  }, [userId]);

  const getItem = (albumId: number) => items.find((i) => i.album_id === albumId);

  //1 rij opslaan: bestaat al?? ->  aangepast (upsert)
  const saveItem = async (item: UserItem) => {

    setItems((prev) =>

      prev.some((i) => i.album_id === item.album_id)
        ? prev.map((i) => (i.album_id === item.album_id ? item : i))
        : [...prev, item]
      
    );

    const { error } = await supabase.from("user_collection").upsert(item);
    if (error) Alert.alert("Error", "Kon je collectie niet opslaan.");
  };

  const setStatus = (albumId: number, status: CollectionStatus) => {

    if (!userId) return;

    const current = getItem(albumId);
    
    saveItem({ user_id: userId, album_id: albumId, status, is_favorite: current?.is_favorite ?? false });
  };

  
  const toggleFavorite = (albumId: number) => {

    if (!userId) return;

    const current = getItem(albumId);
    const isFavorite = !(current?.is_favorite ?? false);
    const status = current?.status ?? null;

    if (!isFavorite && status === null) {
      deleteItem(albumId);
      return;
    }
    
    saveItem({ user_id: userId, album_id: albumId, status, is_favorite: isFavorite });
  };

  // Uit kast halen (verzameling of verlanglijst).
  //Is album favoriet, dan blijft favoriet (favoriet moet ni perse in verzameling of wishlist)
  const removeItem = (albumId: number) => {
    if (!userId) return;
    const current = getItem(albumId);
    if (current?.is_favorite) {
      saveItem({ ...current, status: null });
      return;
    }
    deleteItem(albumId);
  };

  // De rij echt verwijderen uit Supabase
  const deleteItem = async (albumId: number) => {
    if (!userId) return;
    setItems((prev) => prev.filter((i) => i.album_id !== albumId));
    const { error } = await supabase
      .from("user_collection")
      .delete()
      .eq("user_id", userId)
      .eq("album_id", albumId);
    if (error) Alert.alert("Error", "Kon het album niet verwijderen.");
  };

  return (
    <CollectionContext.Provider value={{ items, getItem, setStatus, toggleFavorite, removeItem }}>
      {children}
    </CollectionContext.Provider>
  );
};