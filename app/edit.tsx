import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { auth, db } from "../constants/FirebaseConfig";

export default function EditTaskScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState("low");
  const [category, setCategory] = useState("Personal");
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  useEffect(() => {
    if (id) {
      getDoc(doc(db, "tasks", id)).then((snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setTitle(data.title);
          setDescription(data.description || "");
          setDueDate(
            data.dueDate?.toDate
              ? data.dueDate.toDate().toISOString().slice(0, 16)
              : "",
          );
          setPriority(data.priority || "low");
          setCategory(data.category || "Personal");
        }
      });
    }
  }, [id]);

  const save = async () => {
    if (!title.trim()) {
      Alert.alert("Required Field", "Please enter a task title");
      return;
    }
    setLoading(true);

    try {
      const data = {
        title: title.trim(),
        description: description.trim(),
        dueDate: dueDate ? new Date(dueDate) : null,
        priority,
        category,
        updatedAt: serverTimestamp(),
      };

      if (id) {
        await updateDoc(doc(db, "tasks", id), data);
      } else {
        await addDoc(collection(db, "tasks"), {
          ...data,
          completed: false,
          userId: auth.currentUser?.uid,
          createdAt: serverTimestamp(),
        });
      }

      router.replace("/(tabs)");
    } catch (err: any) {
      Alert.alert("Error", `Failed to save task: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            {id ? "Edit Task" : "New Task"}
          </Text>
          <Text style={styles.headerSubtitle}>
            {id
              ? "Update your task details"
              : "Fill in the details for your new task"}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.inputLabel}>Title</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Weekly Grocery Shopping"
            placeholderTextColor="#94a3b8"
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.inputLabel}>Description (Optional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Add some details..."
            placeholderTextColor="#94a3b8"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
          />

          <Text style={styles.inputLabel}>Due Date (YYYY-MM-DDTHH:MM)</Text>
          <View style={styles.inputIconWrapper}>
            <Ionicons
              name="calendar-outline"
              size={20}
              color="#64748b"
              style={styles.inputIcon}
            />
            <TextInput
              style={[
                styles.input,
                { flex: 1, marginBottom: 0, borderWidth: 0 },
              ]}
              placeholder="2023-12-31T15:00"
              placeholderTextColor="#94a3b8"
              value={dueDate}
              onChangeText={setDueDate}
            />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.inputLabel}>Priority</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={priority}
              onValueChange={setPriority}
              style={styles.picker}
              dropdownIconColor="#2563eb"
            >
              <Picker.Item label="🔴 High Priority" value="high" />
              <Picker.Item label="🟡 Medium Priority" value="medium" />
              <Picker.Item label="🟢 Low Priority" value="low" />
            </Picker>
          </View>

          <Text style={styles.inputLabel}>Category</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={category}
              onValueChange={setCategory}
              style={styles.picker}
              dropdownIconColor="#2563eb"
            >
              <Picker.Item label="💼 Work" value="Work" />
              <Picker.Item label="🏠 Personal" value="Personal" />
              <Picker.Item label="📚 Study" value="Study" />
              <Picker.Item label="✨ Other" value="Other" />
            </Picker>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.saveButton, loading && styles.disabledButton]}
          onPress={save}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons
                name="cloud-upload-outline"
                size={22}
                color="#fff"
                style={{ marginRight: 8 }}
              />
              <Text style={styles.saveButtonText}>
                {id ? "Update Task" : "Create Task"}
              </Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => router.back()}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  content: {
    padding: 20,
    paddingTop: 40,
  },
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#1e293b",
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 16,
    color: "#64748b",
    marginTop: 4,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: { elevation: 2 },
    }),
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#475569",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: "#f1f5f9",
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: "#1e293b",
    marginBottom: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  inputIconWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f1f5f9",
    borderRadius: 12,
    paddingHorizontal: 14,
    marginBottom: 16,
  },
  inputIcon: {
    marginRight: 10,
  },
  pickerWrapper: {
    backgroundColor: "#f1f5f9",
    borderRadius: 12,
    marginBottom: 16,
    overflow: "hidden",
  },
  picker: {
    height: 55,
    width: "100%",
  },
  saveButton: {
    backgroundColor: "#2563eb",
    flexDirection: "row",
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    ...Platform.select({
      ios: {
        shadowColor: "#2563eb",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: { elevation: 4 },
    }),
  },
  disabledButton: {
    backgroundColor: "#94a3b8",
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
  cancelButton: {
    marginTop: 16,
    alignItems: "center",
    padding: 10,
    marginBottom: 30,
  },
  cancelButtonText: {
    color: "#64748b",
    fontSize: 16,
    fontWeight: "600",
  },
});
