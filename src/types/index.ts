export interface Profile {
  id: string;
  username: string;
  avatar_url: string | null;
}

export interface Artist {
  id: number;
  name: string;
  genre: string;
  country: string;
  active_since: number;
  bio: string;
  image_url: string;
}

export type AlbumType = "studio" | "ep" | "compilation";

export interface Album {
  id: number;
  artist_id: number;
  artist_name: string;
  title: string;
  release_year: number;
  release_date: string | null;
  label: string;
  type: AlbumType;
  cover_url: string;
  barcode: string;
}

export interface Review {
  id: number;
  user_id: string;
  album_id: number;
  rating: number; 
  text: string;
  photo_url: string | null;
  created_at: string; 
  profiles: { username: string; avatar_url: string | null } | null; 
}

export type CollectionStatus = "owned" | "wishlist";

export type CollectionTab = CollectionStatus | "favorites";

export interface UserItem {
  user_id: string;
  album_id: number;
  status: CollectionStatus | null; 
  is_favorite: boolean;
}