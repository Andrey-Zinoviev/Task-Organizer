import { auth } from "@/constants/FirebaseConfig";
import { Ionicons } from "@expo/vector-icons";
import { signOut } from "firebase/auth";
import {
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function ProfileScreen() {
  const userEmail = auth.currentUser?.email || "Guest";
  const userInitials = userEmail.substring(0, 2).toUpperCase();

  return (
    <View style={styles.container}>
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{userInitials}</Text>
        </View>

        <Text style={styles.label}>Logged in as</Text>
        <Text style={styles.email}>{userEmail}</Text>
      </View>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={() => signOut(auth)}
        activeOpacity={0.8}
      >
        <Ionicons
          name="log-out-outline"
          size={20}
          color="#ef4444"
          style={styles.icon}
        />
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
    alignItems: "center",
    paddingHorizontal: 25,
    paddingTop: 80,
  },
  profileCard: {
    width: "100%",
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: 30,
    alignItems: "center",
    marginBottom: 30,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#eff6ff",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    borderWidth: 4,
    borderColor: "#f1f5f9",
  },
  avatarText: {
    fontSize: 28,
    fontWeight: "700",
    color: "#2563eb",
  },
  label: {
    fontSize: 14,
    color: "#94a3b8",
    marginBottom: 4,
    fontWeight: "500",
  },
  email: {
    fontSize: 20,
    fontWeight: "600",
    color: "#1e293b",
  },
  logoutButton: {
    flexDirection: "row",
    backgroundColor: "#fee2e2",
    paddingVertical: 16,
    paddingHorizontal: 25,
    borderRadius: 16,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    marginRight: 10,
  },
  logoutText: {
    color: "#ef4444",
    fontSize: 16,
    fontWeight: "700",
  },
});
