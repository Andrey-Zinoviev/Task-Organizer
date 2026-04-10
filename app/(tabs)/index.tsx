import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { auth, db } from "../../constants/FirebaseConfig";

const CATEGORY_COLORS: Record<string, string> = {
  Work: "#3b82f6",
  Personal: "#10b981",
  Study: "#8b5cf6",
  Other: "#64748b",
};

const PRIORITY_COLORS: Record<string, string> = {
  high: "#ef4444",
  medium: "#f59e0b",
  low: "#10b981",
};

export default function TasksScreen() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [sortBy, setSortBy] = useState<"dueDate" | "title">("dueDate");
  const [searchText, setSearchText] = useState("");
  const [filterCompleted, setFilterCompleted] = useState<
    "all" | "done" | "notdone"
  >("all");
  const router = useRouter();

  const fetchTasks = async () => {
    if (!auth.currentUser) return;
    setLoading(true);
    try {
      const q = query(
        collection(db, "tasks"),
        where("userId", "==", auth.currentUser.uid),
        orderBy(sortBy, "asc"),
      );
      const querySnapshot = await getDocs(q);
      let data = querySnapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));

      data = data.filter((t: any) =>
        t.title.toLowerCase().includes(searchText.toLowerCase()),
      );

      if (filterCompleted === "done") {
        data = data.filter((t: any) => t.completed);
      } else if (filterCompleted === "notdone") {
        data = data.filter((t: any) => !t.completed);
      }

      setTasks(data);
    } catch (err) {
      console.error("Error fetching tasks:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert("Confirmation", "Are you sure you want to delete this task?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteDoc(doc(db, "tasks", id));
          setTasks((prev) => prev.filter((t) => t.id !== id));
        },
      },
    ]);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) fetchTasks();
      else setTasks([]);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [sortBy, searchText, filterCompleted]);

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: "My Tasks",
          headerRight: () => (
            <TouchableOpacity
              onPress={() => router.push("../edit")}
              activeOpacity={0.7}
            >
              <Ionicons name="add-circle" size={32} color="#2563eb" />
            </TouchableOpacity>
          ),
        }}
      />

      <View style={styles.searchContainer}>
        <Ionicons
          name="search-outline"
          size={20}
          color="#94a3b8"
          style={styles.searchIcon}
        />
        <TextInput
          placeholder="Search tasks..."
          style={styles.searchInput}
          value={searchText}
          onChangeText={setSearchText}
          placeholderTextColor="#94a3b8"
        />
      </View>

      <View style={styles.filterContainer}>
        {(["all", "done", "notdone"] as const).map((type) => (
          <TouchableOpacity
            key={type}
            style={[
              styles.filterButton,
              filterCompleted === type && styles.filterButtonActive,
            ]}
            onPress={() => setFilterCompleted(type)}
          >
            <Text
              style={[
                styles.filterText,
                filterCompleted === type
                  ? styles.filterTextActive
                  : { color: "#64748b" },
              ]}
            >
              {type === "all" ? "All" : type === "done" ? "Done" : "Pending"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.sortContainer}>
        <TouchableOpacity
          style={styles.sortToggle}
          onPress={() => setSortBy(sortBy === "dueDate" ? "title" : "dueDate")}
        >
          <Ionicons name="swap-vertical" size={16} color="#2563eb" />
          <Text style={styles.sortText}>
            Sorted by:{" "}
            <Text style={{ fontWeight: "700" }}>
              {sortBy === "dueDate" ? "Date" : "Title"}
            </Text>
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 20 }}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={fetchTasks}
            tintColor="#2563eb"
          />
        }
        renderItem={({ item }) => (
          <View style={[styles.card, item.completed && styles.cardCompleted]}>
            <TouchableOpacity
              style={styles.checkButton}
              onPress={async () => {
                await updateDoc(doc(db, "tasks", item.id), {
                  completed: !item.completed,
                  updatedAt: serverTimestamp(),
                });
                setTasks((prev) =>
                  prev.map((t) =>
                    t.id === item.id ? { ...t, completed: !t.completed } : t,
                  ),
                );
              }}
            >
              <Ionicons
                name={item.completed ? "checkmark-circle" : "ellipse-outline"}
                size={26}
                color={item.completed ? "#10b981" : "#cbd5e1"}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.textContainer}
              onPress={() =>
                router.push({ pathname: "../edit", params: { id: item.id } })
              }
            >
              <Text
                style={[styles.title, item.completed && styles.textDisabled]}
              >
                {item.title}
              </Text>
              {item.description ? (
                <Text
                  numberOfLines={1}
                  style={[
                    styles.description,
                    item.completed && styles.textDisabled,
                  ]}
                >
                  {item.description}
                </Text>
              ) : null}

              <View style={styles.metaContainer}>
                {item.dueDate && (
                  <View style={styles.dateBadge}>
                    <Ionicons
                      name="calendar-outline"
                      size={12}
                      color="#64748b"
                    />
                    <Text style={styles.dateText}>
                      {item.dueDate.toDate
                        ? item.dueDate.toDate().toLocaleDateString()
                        : ""}
                    </Text>
                  </View>
                )}
                {item.category && (
                  <View
                    style={[
                      styles.tag,
                      {
                        backgroundColor: CATEGORY_COLORS[item.category] + "20",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.tagText,
                        { color: CATEGORY_COLORS[item.category] },
                      ]}
                    >
                      {item.category}
                    </Text>
                  </View>
                )}
                {item.priority && (
                  <View
                    style={[
                      styles.tag,
                      {
                        backgroundColor:
                          PRIORITY_COLORS[item.priority.toLowerCase()] + "20",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.tagText,
                        { color: PRIORITY_COLORS[item.priority.toLowerCase()] },
                      ]}
                    >
                      {item.priority}
                    </Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleDelete(item.id)}
              style={styles.deleteButton}
            >
              <Ionicons name="trash-outline" size={20} color="#f87171" />
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyState}>
              <Ionicons
                name="document-text-outline"
                size={60}
                color="#cbd5e1"
              />
              <Text style={styles.emptyText}>No tasks found</Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc", paddingHorizontal: 16 },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 12,
    marginTop: 15,
    height: 45,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
      },
      android: { elevation: 2 },
    }),
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 16, color: "#1e293b" },
  filterContainer: {
    flexDirection: "row",
    gap: 8,
    marginVertical: 15,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f1f5f9",
  },
  filterButtonActive: {
    backgroundColor: "#2563eb",
  },
  filterText: { fontSize: 13, fontWeight: "600" },
  filterTextActive: { color: "#fff" },
  sortContainer: {
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  sortToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#eff6ff",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  sortText: { fontSize: 12, color: "#2563eb" },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 3,
      },
      android: { elevation: 3 },
    }),
  },
  cardCompleted: { opacity: 0.7 },
  checkButton: { marginRight: 12 },
  textContainer: { flex: 1 },
  title: { fontSize: 17, fontWeight: "600", color: "#1e293b", marginBottom: 2 },
  description: { fontSize: 14, color: "#64748b", marginBottom: 8 },
  textDisabled: { textDecorationLine: "line-through", color: "#94a3b8" },
  metaContainer: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  dateBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginRight: 8,
  },
  dateText: { fontSize: 11, color: "#64748b" },
  tag: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  tagText: { fontSize: 10, fontWeight: "700", textTransform: "uppercase" },
  deleteButton: { padding: 4, marginLeft: 8 },
  emptyState: { alignItems: "center", marginTop: 100 },
  emptyText: {
    marginTop: 12,
    fontSize: 16,
    color: "#94a3b8",
    fontWeight: "500",
  },
});
