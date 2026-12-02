import uuid from "react-native-uuid";
// mmkvStorage.js
import { MMKV } from "react-native-mmkv";

// Initialize the storage
export const storage = new MMKV();

type StorageKeys = {
  users: User[];
  currentUser: User;
};

export type User = {
  id: string;
  name: string;
};
//~~ LEGACY USER CONVERSION ----------------------------------------------
// Before Jan 2025 users were stored as plain name strings and their data
// lived in the `${name}.storage` MMKV store. Using the name as the id keeps
// that store, so a converted user still sees their movies and settings.
const toUser = (value: unknown): User | undefined => {
  if (typeof value === "string") return value ? { id: value, name: value } : undefined;
  if (typeof value !== "object" || value === null) return undefined;
  const { id, name } = value as { id?: unknown; name?: unknown };
  if (typeof id === "string" && id) return { id, name: typeof name === "string" ? name : id };
  if (typeof name === "string" && name) return { id: name, name };
  return undefined;
};

// Rewrites stored users and currentUser as { id, name } objects. Entries that
// can't be converted are dropped. Safe to call on every launch.
export const normalizeStoredUsers = () => {
  const rawUsers: unknown = getItem("users");
  const rawCurrent: unknown = getItem("currentUser");

  const users: User[] = [];
  const seen = new Set<string>();
  const addUser = (user: User | undefined) => {
    if (!user || seen.has(user.id)) return;
    seen.add(user.id);
    users.push(user);
  };
  if (Array.isArray(rawUsers)) rawUsers.forEach((value) => addUser(toUser(value)));

  const currentUser = toUser(rawCurrent);
  addUser(currentUser);

  if (rawUsers !== undefined || users.length > 0) {
    if (JSON.stringify(rawUsers) !== JSON.stringify(users)) setItem("users", users);
  }
  if (rawCurrent !== undefined) {
    if (!currentUser) removeItem("currentUser");
    else if (JSON.stringify(rawCurrent) !== JSON.stringify(currentUser)) {
      setItem("currentUser", currentUser);
    }
  }
};

//~~ Register/ADD New User (add to users array in storage)
export const addNewUser = (newUserName: string) => {
  const existingUsers = (getItem("users") as User[]) || [];
  if (!newUserName || newUserName === "") return existingUsers || [];
  const newUserId = uuid.v4();
  let newUsers = existingUsers;

  // Make sure we don't duplicate user names
  if (!existingUsers.some((el) => el.name === newUserName)) {
    newUsers = [...newUsers, { id: newUserId, name: newUserName }];
  }

  setItem("users", newUsers);
  return newUsers;
};

export const updateUser = (userId: string, newName: string) => {
  const existingUsers = getItem("users") as User[];
  if (!userId || !newName) return;

  for (let user of existingUsers) {
    if (user.id === userId) {
      user.name = newName;
    }
  }
  console.log("Existing Updated", existingUsers);
  setItem("users", existingUsers);
};
//~~ REMOVE USER ----------------------------------------------
export const removeUser = (userId: string) => {
  const existingUsers = getItem("users");
  if (!existingUsers || !userId) return undefined;

  const newUsers = existingUsers.filter((el: User) => el.id !== userId);
  setItem("users", newUsers);
  return newUsers;
};

//~~ SIGNIN - Set currentUser local storage item
export const signIn = (user: User) => {
  setItem("currentUser", user);
};
//~~ SIGNOUT - remove currentUser local storage item
export const signOut = () => {
  removeItem("currentUser");
};
//~~ GET CURRENT USER - returns the current user stored in "currentUser" storage
export const getCurrentUser = (): User => {
  return getItem("currentUser");
};

//~~ GET ALL USERS ----------------------------------------------
export const getAllUsers = (): User[] => {
  return getItem("users");
};

//~~ MMKV Utility Functions ----------------------------------------------
export const setItem = <K extends keyof StorageKeys>(key: K, value: StorageKeys[K]) => {
  storage.set(key, JSON.stringify(value));
};

export const getItem = (key: keyof StorageKeys) => {
  const value = storage.getString(key);
  return value ? JSON.parse(value) : undefined;
};

export const removeItem = (key: keyof StorageKeys) => {
  storage.delete(key);
};
