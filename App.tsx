import React, { useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type Screen = "welcome" | "dashboard";

export default function App() {
  const [screen, setScreen] = useState<Screen>("welcome");
  const [notice, setNotice] = useState("");

  const openDashboard = () => {
    setNotice("Preview mode — connect Discord sign-in before using an account.");
    setScreen("dashboard");
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#090D18" />
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.topBar}>
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>E</Text></View>
          <Text style={styles.brand}>EON <Text style={styles.brandLight}>LAUNCHER</Text></Text>
          <View style={styles.versionPill}><Text style={styles.versionText}>iOS • 0.1</Text></View>
        </View>

        {screen === "welcome" ? (
          <View style={styles.welcome}>
            <View style={styles.glow} />
            <Text style={styles.eyebrow}>THE NEXT DROP STARTS HERE</Text>
            <Text style={styles.hero}>Your games.{ "\n" }Your <Text style={styles.accent}>Eon.</Text></Text>
            <Text style={styles.subtitle}>
              One home for your Eon account, community, and supported game builds.
            </Text>
            <View style={styles.panel}>
              <Text style={styles.panelTitle}>WELCOME TO EON</Text>
              <Text style={styles.panelCopy}>
                Sign in with your community account to access your launcher dashboard.
              </Text>
              <TouchableOpacity
                accessibilityRole="button"
                style={styles.primaryButton}
                onPress={() => setNotice("Discord sign-in is not connected yet. We'll add the secure OAuth flow next.")}
              >
                <Text style={styles.primaryButtonText}>CONTINUE WITH DISCORD</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.secondaryButton} onPress={openDashboard}>
                <Text style={styles.secondaryButtonText}>PREVIEW DASHBOARD</Text>
              </TouchableOpacity>
            </View>
            {notice ? <Text style={styles.notice}>{notice}</Text> : null}
            <Text style={styles.footer}>EON LAUNCHER • BUILT FOR THE COMMUNITY</Text>
          </View>
        ) : (
          <View style={styles.dashboard}>
            <Text style={styles.eyebrow}>YOUR SPACE</Text>
            <Text style={styles.heading}>Welcome to Eon.</Text>
            <Text style={styles.subtitle}>Your launcher dashboard is ready for its first build.</Text>
            <View style={styles.statusCard}>
              <View style={styles.statusDot} />
              <View style={{ flex: 1 }}>
                <Text style={styles.statusTitle}>LAUNCHER STATUS</Text>
                <Text style={styles.statusValue}>iOS interface preview</Text>
              </View>
              <Text style={styles.statusTag}>PREVIEW</Text>
            </View>
            <View style={styles.gameCard}>
              <View style={styles.gameArtwork}>
                <Text style={styles.gameSeason}>CHAPTER 2</Text>
                <Text style={styles.gameTitle}>SEASON 2</Text>
                <Text style={styles.gameCaption}>EON LEGACY BUILDS</Text>
              </View>
              <View style={styles.gameInfo}>
                <Text style={styles.gameName}>Fortnite • v12.60</Text>
                <Text style={styles.gameDescription}>
                  Build information and availability will appear here.
                </Text>
                <View style={styles.unavailable}>
                  <Text style={styles.unavailableText}>iOS GAME BUILD NOT AVAILABLE</Text>
                </View>
                <TouchableOpacity
                  style={styles.disabledButton}
                  onPress={() => setNotice("The Windows v12.60 .exe cannot run on iPhone. An iOS-compatible game build is required.")}
                >
                  <Text style={styles.disabledButtonText}>DOWNLOAD • NOT READY</Text>
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.quickRow}>
              <View style={styles.quickCard}>
                <Text style={styles.quickLabel}>ACCOUNT</Text>
                <Text style={styles.quickValue}>Discord</Text>
                <Text style={styles.quickHint}>Sign-in setup pending</Text>
              </View>
              <View style={styles.quickCard}>
                <Text style={styles.quickLabel}>COMMUNITY</Text>
                <Text style={styles.quickValue}>Eon Discord</Text>
                <Text style={styles.quickHint}>Invite link to be added</Text>
              </View>
            </View>
            {notice ? <Text style={styles.notice}>{notice}</Text> : null}
            <TouchableOpacity style={styles.secondaryButton} onPress={() => { setScreen("welcome"); setNotice(""); }}>
              <Text style={styles.secondaryButtonText}>SIGN OUT / BACK</Text>
            </TouchableOpacity>
            <Text style={styles.footer}>EON LAUNCHER • BUILT FOR THE COMMUNITY</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#090D18" },
  page: { flexGrow: 1, paddingHorizontal: 22, paddingTop: 18, paddingBottom: 36 },
  topBar: { flexDirection: "row", alignItems: "center", marginBottom: 42 },
  brandMark: { width: 34, height: 34, borderRadius: 11, backgroundColor: "#35D6F2", alignItems: "center", justifyContent: "center", marginRight: 10 },
  brandMarkText: { color: "#07111B", fontSize: 22, fontWeight: "900" },
  brand: { color: "#F4F7FC", fontSize: 15, fontWeight: "900", letterSpacing: 1.7 },
  brandLight: { color: "#8B98AE", fontWeight: "500" },
  versionPill: { marginLeft: "auto", borderWidth: 1, borderColor: "#26364D", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6 },
  versionText: { color: "#8EA0B9", fontSize: 10, fontWeight: "700" },
  welcome: { flex: 1, justifyContent: "center", paddingTop: 20 },
  glow: { position: "absolute", top: 20, right: -100, width: 250, height: 250, borderRadius: 150, backgroundColor: "#102E45", opacity: 0.55 },
  eyebrow: { color: "#35D6F2", fontSize: 10, fontWeight: "900", letterSpacing: 2.5, marginBottom: 14 },
  hero: { color: "#F5F7FB", fontSize: 48, lineHeight: 54, fontWeight: "900", letterSpacing: -1.5 },
  accent: { color: "#35D6F2" },
  subtitle: { color: "#93A1B6", fontSize: 14, lineHeight: 22, marginTop: 14, marginBottom: 28, maxWidth: 330 },
  panel: { backgroundColor: "#111A2A", borderColor: "#23334A", borderWidth: 1, borderRadius: 22, padding: 20 },
  panelTitle: { color: "#F4F7FC", fontSize: 13, fontWeight: "900", letterSpacing: 1.4 },
  panelCopy: { color: "#91A0B5", fontSize: 13, lineHeight: 20, marginTop: 9, marginBottom: 20 },
  primaryButton: { backgroundColor: "#35D6F2", borderRadius: 13, paddingVertical: 16, alignItems: "center" },
  primaryButtonText: { color: "#07111B", fontSize: 12, fontWeight: "900", letterSpacing: 1 },
  secondaryButton: { borderColor: "#2A3A51", borderWidth: 1, borderRadius: 13, paddingVertical: 15, alignItems: "center", marginTop: 11 },
  secondaryButtonText: { color: "#D5DEEA", fontSize: 11, fontWeight: "800", letterSpacing: 1 },
  notice: { color: "#F4C979", backgroundColor: "#2B2519", borderRadius: 10, padding: 12, fontSize: 12, lineHeight: 18, marginTop: 16 },
  footer: { color: "#53627A", fontSize: 9, fontWeight: "800", letterSpacing: 1.5, textAlign: "center", marginTop: 34 },
  dashboard: { flex: 1 },
  heading: { color: "#F5F7FB", fontSize: 32, fontWeight: "900", letterSpacing: -0.8 },
  statusCard: { flexDirection: "row", alignItems: "center", backgroundColor: "#111A2A", borderColor: "#23334A", borderWidth: 1, borderRadius: 16, padding: 15, marginBottom: 18 },
  statusDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: "#F4C979", marginRight: 12 },
  statusTitle: { color: "#7F90A8", fontSize: 9, fontWeight: "900", letterSpacing: 1.4 },
  statusValue: { color: "#E7EDF7", fontSize: 13, fontWeight: "700", marginTop: 4 },
  statusTag: { color: "#F4C979", fontSize: 9, fontWeight: "900", letterSpacing: 1 },
  gameCard: { backgroundColor: "#111A2A", borderColor: "#26364D", borderWidth: 1, borderRadius: 20, overflow: "hidden", marginBottom: 16 },
  gameArtwork: { minHeight: 150, backgroundColor: "#17384C", padding: 20, justifyContent: "flex-end" },
  gameSeason: { color: "#9AEFFF", fontSize: 11, fontWeight: "900", letterSpacing: 3 },
  gameTitle: { color: "#FFFFFF", fontSize: 34, fontWeight: "900", letterSpacing: -1 },
  gameCaption: { color: "#A9C5D5", fontSize: 9, fontWeight: "800", letterSpacing: 2, marginTop: 3 },
  gameInfo: { padding: 17 },
  gameName: { color: "#F4F7FC", fontSize: 17, fontWeight: "900" },
  gameDescription: { color: "#91A0B5", fontSize: 12, lineHeight: 18, marginTop: 6, marginBottom: 13 },
  unavailable: { alignSelf: "flex-start", backgroundColor: "#34291E", borderRadius: 6, paddingHorizontal: 9, paddingVertical: 6, marginBottom: 12 },
  unavailableText: { color: "#F4C979", fontSize: 9, fontWeight: "900", letterSpacing: 0.8 },
  disabledButton: { backgroundColor: "#263246", borderRadius: 11, paddingVertical: 14, alignItems: "center" },
  disabledButtonText: { color: "#8493A9", fontSize: 10, fontWeight: "900", letterSpacing: 1 },
  quickRow: { flexDirection: "row", gap: 12, marginBottom: 6 },
  quickCard: { flex: 1, backgroundColor: "#111A2A", borderColor: "#23334A", borderWidth: 1, borderRadius: 15, padding: 14 },
  quickLabel: { color: "#7F90A8", fontSize: 9, fontWeight: "900", letterSpacing: 1.2 },
  quickValue: { color: "#F4F7FC", fontSize: 13, fontWeight: "800", marginTop: 9 },
  quickHint: { color: "#7F90A8", fontSize: 10, marginTop: 5 }
});