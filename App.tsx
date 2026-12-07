import React, { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, Image, Linking, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import * as WebBrowser from "expo-web-browser";
import * as SecureStore from "expo-secure-store";
import { createClient, Session, User } from "@supabase/supabase-js";
import Svg, { Defs, LinearGradient, Stop, Rect, Path } from "react-native-svg";

WebBrowser.maybeCompleteAuthSession();

const SUPABASE_URL = "https://psliqrenbdbwhdymaddr.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_mkm2AnvBv7gs0qj75SaLrA_ookWnBZV";
const REDIRECT_URL = "eonlauncher://auth/callback";

const secureStorage = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key)
};

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: secureStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    flowType: "pkce"
  }
});

type Screen = "welcome" | "dashboard";
function EonMark({ size = 34 }: { size?: number }) {
  return <Svg width={size} height={size} viewBox="0 0 512 512"><Defs><LinearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#281544" /><Stop offset="1" stopColor="#090711" /></LinearGradient><LinearGradient id="glow"><Stop offset="0" stopColor="#e1caff" /><Stop offset="1" stopColor="#9b5cff" /></LinearGradient></Defs><Rect width="512" height="512" rx="112" fill="url(#bg)" /><Rect x="18" y="18" width="476" height="476" rx="98" fill="none" stroke="#c39aff" strokeOpacity=".28" strokeWidth="3" /><Path d="M342 136H190c-43 0-70 27-70 70v100c0 43 27 70 70 70h152v-62H197c-10 0-15-5-15-15v-18h160v-60H182v-18c0-10 5-15 15-15h145z" fill="url(#glow)" /></Svg>;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("welcome");
  const [session, setSession] = useState<Session | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [importing, setImporting] = useState(false);
  const [importedIpa, setImportedIpa] = useState<{name:string; size:number; uri:string} | null>(null);
  const [launchUrl, setLaunchUrl] = useState("");
  const [launchUrlDraft, setLaunchUrlDraft] = useState("");
  const [siriusUrl, setSiriusUrl] = useState("http://ma69ded6.free.tryportwarp.cc:16203");
  const [siriusUrlDraft, setSiriusUrlDraft] = useState("http://ma69ded6.free.tryportwarp.cc:16203");
  const [siriusStatus, setSiriusStatus] = useState("NOT CONNECTED");
  const [checkingSirius, setCheckingSirius] = useState(false);
  const [sharingIpa, setSharingIpa] = useState(false);

  useEffect(() => {
    SecureStore.getItemAsync("eon_launch_url").then(saved => { if (saved) { setLaunchUrl(saved); setLaunchUrlDraft(saved); } });
    SecureStore.getItemAsync("eon_sirius_url").then(saved => { if (saved) { setSiriusUrl(saved); setSiriusUrlDraft(saved); } });
    SecureStore.getItemAsync("eon_fortnite_ipa").then(async raw => {
      if (!raw) return;
      try {
        const saved = JSON.parse(raw);
        const info = await FileSystem.getInfoAsync(saved.uri);
        if (info.exists) setImportedIpa(saved);
      } catch { /* Ignore an expired or invalid import record. */ }
    });
    let alive = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!alive) return;
      if (error) setNotice(error.message);
      setSession(data.session);
      if (data.session) setScreen("dashboard");
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setScreen(nextSession ? "dashboard" : "welcome");
    });
    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const signIn = async () => {
    if (busy) return;
    setBusy(true);
    setNotice("");
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "discord",
        options: { redirectTo: REDIRECT_URL, skipBrowserRedirect: true }
      });
      if (error) throw error;
      if (!data.url) throw new Error("Supabase did not return a Discord authorization URL.");

      const result = await WebBrowser.openAuthSessionAsync(data.url, REDIRECT_URL);
      if (result.type !== "success" || !("url" in result)) {
        if (result.type === "cancel" || result.type === "dismiss") setNotice("Sign-in was cancelled. Tap Continue with Discord to try again.");
        else setNotice("Discord sign-in did not return to EON. Check the Supabase redirect URL configuration.");
        return;
      }

      const callbackUrl = new URL(result.url);
      const callbackError = callbackUrl.searchParams.get("error_description") || callbackUrl.searchParams.get("error");
      if (callbackError) throw new Error(callbackError);
      const code = callbackUrl.searchParams.get("code");
      if (!code) throw new Error("EON received the Discord return link, but it did not include an authorization code. Verify the redirect URL in Supabase.");
      const { data: exchanged, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
      if (exchangeError) throw exchangeError;
      if (!exchanged.session) throw new Error("Discord authorized the request, but EON did not receive a session.");
      setSession(exchanged.session);
      setScreen("dashboard");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Discord sign-in failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const importFortnite = async () => {
    if (importing) return;
    setImporting(true);
    setNotice("");
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "*/*",
        copyToCacheDirectory: true,
        multiple: false
      });
      if (result.canceled || !result.assets?.length) return;
      const asset = result.assets[0];
      if (!asset.name.toLowerCase().endsWith(".ipa")) {
        setNotice("Please select the Fortnite .ipa file from the Files app.");
        return;
      }
      // The filename is user-controlled; do not treat it as proof of the game version.
      if (!FileSystem.documentDirectory) throw new Error("EON could not access its document storage.");
      const destination = FileSystem.documentDirectory + "Fortnite-v12.41.ipa";
      const old = await FileSystem.getInfoAsync(destination);
      if (old.exists) await FileSystem.deleteAsync(destination, { idempotent: true });
      await FileSystem.copyAsync({ from: asset.uri, to: destination });
      const saved = { name: asset.name, size: asset.size ?? 0, uri: destination };
      await SecureStore.setItemAsync("eon_fortnite_ipa", JSON.stringify(saved));
      setImportedIpa(saved);
      setNotice("IPA saved in EON. Next, send it to Omen/LiveContainer so it can prepare the game for launching.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "The IPA could not be imported.");
    } finally {
      setImporting(false);
    }
  };

  const sendIpaToContainer = async () => {
    if (!importedIpa?.uri) { setNotice("Import the Fortnite IPA first."); return; }
    setSharingIpa(true);
    try {
      await Sharing.shareAsync(importedIpa.uri, { mimeType: "application/octet-stream", dialogTitle: "Send Fortnite IPA to Omen" });
      setNotice("Choose Omen in the iOS share sheet. Finish importing Fortnite there, then copy its Launch URL and paste it below.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not share the IPA. Make sure Omen is installed."); }
    finally { setSharingIpa(false); }
  };

  const saveSiriusUrl = async () => {
    try {
      const value = siriusUrlDraft.trim().replace(/\/$/, "");
      const parsed = new URL(value);
      if (!["http:", "https:"].includes(parsed.protocol) || !parsed.hostname) throw new Error("Enter your Sirius server address, including http:// or https://.");
      await SecureStore.setItemAsync("eon_sirius_url", value);
      setSiriusUrl(value);
      setSiriusStatus("SAVED — NOT TESTED");
      setNotice("Sirius server address saved in EON.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Invalid Sirius server address."); }
  };

  const testSiriusConnection = async () => {
    setCheckingSirius(true);
    setSiriusStatus("CONNECTING…");
    try {
      const value = siriusUrlDraft.trim().replace(/\/$/, "");
      const parsed = new URL(value);
      if (!["http:", "https:"].includes(parsed.protocol) || !parsed.hostname) throw new Error("Enter a valid Sirius server address first.");
      const response = await fetch(value + "/fortnite/api/version");
      if (!response.ok) throw new Error("Sirius responded with HTTP " + response.status);
      const data = await response.json();
      await SecureStore.setItemAsync("eon_sirius_url", value);
      setSiriusUrl(value);
      setSiriusStatus("CONNECTED — " + (data.version || "SERVER ONLINE"));
      setNotice("Connected to Sirius. Server version: " + (data.version || "unknown") + ".");
    } catch (error) {
      setSiriusStatus("CONNECTION FAILED");
      setNotice(error instanceof Error ? error.message : "Could not reach Sirius. Check the PortWARP tunnel and server.");
    } finally { setCheckingSirius(false); }
  };

  const saveLaunchUrl = async () => {
    const value = launchUrlDraft.trim();
    try {
      const parsed = new URL(value);
      const allowed = ["livecontainer", "livecontainer1", "livecontainer2", "livecontainer3", "omen"];
      if (!allowed.includes(parsed.protocol.replace(":", "").toLowerCase()) || parsed.hostname !== "livecontainer-launch") {
        throw new Error("Paste the full Launch URL copied from Omen/LiveContainer. It should contain livecontainer-launch.");
      }
      await SecureStore.setItemAsync("eon_launch_url", value);
      setLaunchUrl(value);
      setNotice("Launch URL saved. EON is ready to hand Fortnite to Omen/LiveContainer.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Invalid Launch URL."); }
  };

  const openFortnite = async () => {
    if (!launchUrl) { setNotice("First send the IPA to Omen, import it there, and paste the copied Launch URL here."); return; }
    try { await Linking.openURL(launchUrl); }
    catch { setNotice("iOS could not open the saved container Launch URL. Check that Omen/LiveContainer is installed and copy the Launch URL again."); }
  };

  const signOut = async () => {
    setBusy(true);
    const { error } = await supabase.auth.signOut();
    setBusy(false);
    if (error) setNotice(error.message);
    else { setSession(null); setScreen("welcome"); setNotice(""); }
  };

  const user: User | null = session?.user ?? null;
  const metadata = user?.user_metadata ?? {};
  const username = metadata.full_name || metadata.name || metadata.user_name || user?.email?.split("@")[0] || "EON Member";
  const avatar = metadata.avatar_url || metadata.picture || metadata.avatar || null;

  return <SafeAreaView style={styles.safe}>
    <StatusBar barStyle="light-content" />
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.topBar}><EonMark /><Text style={styles.brand}>EON <Text style={styles.brandLight}>LAUNCHER</Text></Text><View style={styles.versionPill}><Text style={styles.versionText}>iOS • 0.2</Text></View></View>
      {screen === "welcome" ? <View style={styles.welcome}>
        <Text style={styles.eyebrow}>THE NEXT DROP STARTS HERE</Text>
        <Text style={styles.hero}>Your games.{"\n"}Your <Text style={styles.accent}>Eon.</Text></Text>
        <Text style={styles.subtitle}>One home for your EON account, community, and supported game builds.</Text>
        <View style={styles.panel}>
          <Text style={styles.panelTitle}>WELCOME TO EON</Text>
          <Text style={styles.panelCopy}>Sign in securely with Discord to access your EON account and launcher dashboard.</Text>
          <TouchableOpacity style={[styles.primaryButton, busy && styles.buttonBusy]} disabled={busy} onPress={signIn}>
            {busy ? <ActivityIndicator color="#160D22" /> : <Text style={styles.primaryButtonText}>CONTINUE WITH DISCORD</Text>}
          </TouchableOpacity>
        </View>
        {notice ? <Text style={styles.notice}>{notice}</Text> : null}
        <Text style={styles.footer}>EON LAUNCHER • BUILT FOR THE COMMUNITY</Text>
      </View> : <View style={styles.dashboard}>
        <Text style={styles.eyebrow}>YOUR SPACE</Text>
        <Text style={styles.heading}>Your EON dashboard.</Text>
        <Text style={styles.subtitle}>Your account is connected. Your EON profile will stay available when you return.</Text>
        <View style={styles.statusCard}><View style={styles.statusDot} /><View style={{flex:1}}><Text style={styles.statusTitle}>ACCOUNT STATUS</Text><Text style={styles.statusValue}>Discord connected</Text></View><Text style={styles.statusTag}>ONLINE</Text></View>
        <View style={styles.gameCard}>
          <View style={styles.gameArtwork}><Text style={styles.gameSeason}>CHAPTER 2</Text><Text style={styles.gameTitle}>SEASON 2</Text><Text style={styles.gameCaption}>EON LEGACY BUILDS</Text></View>
          <View style={styles.gameInfo}>
            <Text style={styles.gameName}>Fortnite • v12.41</Text>
            <Text style={styles.gameDescription}>iOS build 12876395. Import the IPA into EON, then install it separately with your signing service.</Text>
            <View style={styles.importStatus}>
              <Text style={styles.importStatusTitle}>{importedIpa ? "IPA IMPORTED" : "NO GAME IPA IMPORTED"}</Text>
              <Text style={styles.importStatusText}>{importedIpa ? importedIpa.name : "Choose your Fortnite v12.41 IPA from the Files app."}</Text>
            </View>
            <TouchableOpacity style={[styles.primaryButton, importing && styles.buttonBusy]} onPress={importFortnite} disabled={importing}>
              {importing ? <ActivityIndicator color="#160D22" /> : <Text style={styles.primaryButtonText}>IMPORT FORTNITE IPA</Text>}
            </TouchableOpacity>
            {importedIpa ? <View style={styles.containerPanel}>
              <Text style={styles.importStatusTitle}>GAME FILE SAVED IN EON</Text>
              <Text style={styles.importStatusText}>{importedIpa.uri}</Text>
              <TouchableOpacity style={styles.secondaryButton} onPress={sendIpaToContainer} disabled={sharingIpa}>
                {sharingIpa ? <ActivityIndicator color="#D8BFFF" /> : <Text style={styles.secondaryButtonText}>SEND IPA TO OMEN / LIVECONTAINER</Text>}
              </TouchableOpacity>
            </View> : null}
            <View style={styles.containerPanel}>
              <Text style={styles.importStatusTitle}>SIRIUS SERVER • PORTWARP TCP</Text>
              <Text style={styles.smallNote}>EON connects to your Sirius backend through your PortWARP tunnel. This is the backend address, not an app-launch link.</Text>
              <TextInput value={siriusUrlDraft} onChangeText={setSiriusUrlDraft} autoCapitalize="none" autoCorrect={false} keyboardType="url" placeholder="http://your-portwarp-host:port" placeholderTextColor="#766A83" style={styles.launchInput} />
              <Text style={styles.importStatusText}>Saved: {siriusUrl}</Text>
              <Text style={styles.importStatusText}>Status: {siriusStatus}</Text>
              <TouchableOpacity style={styles.secondaryButton} onPress={saveSiriusUrl}><Text style={styles.secondaryButtonText}>SAVE SERVER ADDRESS</Text></TouchableOpacity>
              <TouchableOpacity style={styles.secondaryButton} onPress={testSiriusConnection} disabled={checkingSirius}>
                {checkingSirius ? <ActivityIndicator color="#D8BFFF" /> : <Text style={styles.secondaryButtonText}>TEST SIRIUS CONNECTION</Text>}
              </TouchableOpacity>
            </View>
            <View style={styles.containerPanel}>
              <Text style={styles.importStatusTitle}>FORTNITE APP LAUNCH</Text>
              <Text style={styles.smallNote}>PortWARP connects to Sirius. iOS still needs a supported installed-app/container handoff to open Fortnite; the server address cannot replace that launch mechanism.</Text>
              <TextInput value={launchUrlDraft} onChangeText={setLaunchUrlDraft} autoCapitalize="none" autoCorrect={false} placeholder="Omen / LiveContainer Launch URL" placeholderTextColor="#766A83" style={styles.launchInput} />
              <TouchableOpacity style={styles.secondaryButton} onPress={saveLaunchUrl}><Text style={styles.secondaryButtonText}>SAVE APP LAUNCH URL</Text></TouchableOpacity>
            </View>
            <TouchableOpacity style={styles.primaryButton} onPress={openFortnite}>
              <Text style={styles.primaryButtonText}>PLAY FORTNITE</Text>
            </TouchableOpacity>
            <Text style={styles.smallNote}>The Sirius setting configures EON’s backend connection. PLAY still requires a supported iOS app-launch handoff. Discord sign-in is separate from Fortnite authentication; Discord-based game accounts require a compatible game client and Sirius integration.</Text>
          </View>
        </View>
        <View style={styles.profileCard}>
          {avatar ? <Image source={{uri: avatar}} style={styles.avatar} /> : <View style={styles.avatarFallback}><Text style={styles.avatarLetter}>{String(username).slice(0,1).toUpperCase()}</Text></View>}
          <View style={{flex:1}}><Text style={styles.profileLabel}>SIGNED IN AS</Text><Text style={styles.profileName} numberOfLines={1}>{username}</Text></View>
          <TouchableOpacity onPress={signOut} disabled={busy}><Text style={styles.signOut}>SIGN OUT</Text></TouchableOpacity>
        </View>
        {notice ? <Text style={styles.notice}>{notice}</Text> : null}
        <Text style={styles.footer}>EON LAUNCHER • BUILT FOR THE COMMUNITY</Text>
      </View>}
    </ScrollView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe:{flex:1,backgroundColor:"#090711"},page:{flexGrow:1,paddingHorizontal:22,paddingTop:18,paddingBottom:36},
  topBar:{flexDirection:"row",alignItems:"center",marginBottom:42},brand:{color:"#F4F7FC",fontSize:15,fontWeight:"900",letterSpacing:1.7,marginLeft:10},brandLight:{color:"#A99ABF",fontWeight:"500"},
  versionPill:{marginLeft:"auto",borderWidth:1,borderColor:"#40304F",borderRadius:20,paddingHorizontal:10,paddingVertical:6},versionText:{color:"#B7A5D0",fontSize:10,fontWeight:"700"},
  welcome:{flex:1,justifyContent:"center",paddingTop:20},eyebrow:{color:"#B58AFF",fontSize:10,fontWeight:"900",letterSpacing:2.5,marginBottom:14},
  hero:{color:"#F5F7FB",fontSize:48,lineHeight:54,fontWeight:"900",letterSpacing:-1.5},accent:{color:"#B58AFF"},
  subtitle:{color:"#A49AAF",fontSize:14,lineHeight:22,marginTop:14,marginBottom:28,maxWidth:340},
  panel:{backgroundColor:"#171222",borderColor:"#3A2B4C",borderWidth:1,borderRadius:22,padding:20},panelTitle:{color:"#F4F7FC",fontSize:13,fontWeight:"900",letterSpacing:1.4},
  panelCopy:{color:"#A49AAF",fontSize:13,lineHeight:20,marginTop:9,marginBottom:20},
  primaryButton:{backgroundColor:"#B58AFF",borderRadius:13,paddingVertical:16,alignItems:"center",minHeight:52,justifyContent:"center"},buttonBusy:{opacity:.7},primaryButtonText:{color:"#160D22",fontSize:12,fontWeight:"900",letterSpacing:1},
  notice:{color:"#F4C979",backgroundColor:"#2B2519",borderRadius:10,padding:12,fontSize:12,lineHeight:18,marginTop:16},
  footer:{color:"#71627F",fontSize:9,fontWeight:"800",letterSpacing:1.5,textAlign:"center",marginTop:34},
  dashboard:{flex:1},heading:{color:"#F5F7FB",fontSize:32,fontWeight:"900",letterSpacing:-.8},
  statusCard:{flexDirection:"row",alignItems:"center",backgroundColor:"#171222",borderColor:"#3A2B4C",borderWidth:1,borderRadius:16,padding:15,marginBottom:18},
  statusDot:{width:9,height:9,borderRadius:5,backgroundColor:"#8DE0B0",marginRight:12},statusTitle:{color:"#9889A6",fontSize:9,fontWeight:"900",letterSpacing:1.4},
  statusValue:{color:"#E7EDF7",fontSize:13,fontWeight:"700",marginTop:4},statusTag:{color:"#8DE0B0",fontSize:9,fontWeight:"900",letterSpacing:1},
  gameCard:{backgroundColor:"#171222",borderColor:"#40304F",borderWidth:1,borderRadius:20,overflow:"hidden",marginBottom:16},
  gameArtwork:{minHeight:150,backgroundColor:"#281544",padding:20,justifyContent:"flex-end"},gameSeason:{color:"#D8C2F5",fontSize:11,fontWeight:"900",letterSpacing:3},
  gameTitle:{color:"#FFFFFF",fontSize:34,fontWeight:"900",letterSpacing:-1},gameCaption:{color:"#C4B2D8",fontSize:9,fontWeight:"800",letterSpacing:2,marginTop:3},
  gameInfo:{padding:17},gameName:{color:"#F4F7FC",fontSize:17,fontWeight:"900"},gameDescription:{color:"#A49AAF",fontSize:12,lineHeight:18,marginTop:6,marginBottom:13},
  importStatus:{backgroundColor:"#211A2D",borderWidth:1,borderColor:"#49365D",borderRadius:11,padding:12,marginBottom:12},importStatusTitle:{color:"#C9A8F5",fontSize:9,fontWeight:"900",letterSpacing:1.2},importStatusText:{color:"#D8D0E2",fontSize:11,lineHeight:16,marginTop:5},
  containerPanel:{backgroundColor:"#211A2D",borderWidth:1,borderColor:"#49365D",borderRadius:12,padding:12,marginTop:12,marginBottom:12},launchInput:{backgroundColor:"#120D1B",borderWidth:1,borderColor:"#55416A",borderRadius:10,color:"#F4F7FC",padding:12,fontSize:11,marginTop:10},
  secondaryButton:{borderWidth:1,borderColor:"#9B75C5",borderRadius:13,paddingVertical:14,alignItems:"center",marginTop:10},secondaryButtonText:{color:"#D8BFFF",fontSize:11,fontWeight:"900",letterSpacing:1},smallNote:{color:"#81768D",fontSize:10,lineHeight:15,marginTop:12},
  unavailable:{alignSelf:"flex-start",backgroundColor:"#34291E",borderRadius:6,paddingHorizontal:9,paddingVertical:6},unavailableText:{color:"#F4C979",fontSize:9,fontWeight:"900",letterSpacing:.8},
  profileCard:{flexDirection:"row",alignItems:"center",gap:12,backgroundColor:"#171222",borderColor:"#3A2B4C",borderWidth:1,borderRadius:16,padding:13,marginTop:4},
  avatar:{width:42,height:42,borderRadius:21,backgroundColor:"#30263D"},avatarFallback:{width:42,height:42,borderRadius:21,backgroundColor:"#493268",alignItems:"center",justifyContent:"center"},
  avatarLetter:{color:"#FFFFFF",fontSize:17,fontWeight:"900"},profileLabel:{color:"#9889A6",fontSize:9,fontWeight:"900",letterSpacing:1.2},
  profileName:{color:"#F4F7FC",fontSize:13,fontWeight:"800",marginTop:4},signOut:{color:"#C5A6F2",fontSize:10,fontWeight:"900",letterSpacing:.8}
});
