import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Linking, Platform, SafeAreaView, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { WebView } from 'react-native-webview';
import pages from './pages';

// HTML dosyalari gercek bir origin'de calissin ki localStorage/Firebase calissin
const BASE = 'https://sohbet-arkadasim-b1402.firebaseapp.com';

// "Gruplar.html", "go:Giris", "Grup_Ayarlar.html" gibi adresleri sayfa anahtarina cevirir
function resolvePage(raw) {
  const key = raw
    .replace(/^go:/i, '')
    .replace(/^https?:\/\/[^/]+\/?/i, '')
    .split(/[?#]/)[0]
    .replace(/\.html$/i, '')
    .toLowerCase()
    .replace(/-/g, '_');
  switch (key) {
    case '':
    case 'index':
    case 'giris':
      return 'index';
    case 'gruplar':
      return 'gruplar';
    case 'mesaj':
      return 'mesaj';
    case 'grup_ayarlari':
    case 'grup_ayarlar':
      return 'grup_ayarlari';
    default:
      return null;
  }
}

export default function App() {
  const [history, setHistory] = useState(['index']);
  const page = history[history.length - 1];
  const loaded = useRef(false);

  const goTo = useCallback((next) => {
    setHistory((h) => (h[h.length - 1] === next ? h : [...h, next]));
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (history.length > 1) {
        setHistory((h) => h.slice(0, -1));
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [history.length]);

  const onShouldStart = (req) => {
    const url = req.url;
    // Sayfanin kendi ilk yuklemesine izin ver
    if (!loaded.current || url === 'about:blank' || url === BASE || url === `${BASE}/`) {
      return true;
    }
    const target = resolvePage(url);
    if (target) {
      goTo(target);
      return false;
    }
    if (/^https?:/i.test(url) && !url.startsWith(BASE)) {
      Linking.openURL(url);
      return false;
    }
    return true;
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <WebView
        key={page}
        source={{ html: pages[page], baseUrl: BASE }}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        mediaCapturePermissionGrantType="grant"
        onLoadEnd={() => {
          loaded.current = true;
        }}
        onLoadStart={() => {
          loaded.current = false;
        }}
        onShouldStartLoadWithRequest={onShouldStart}
        style={styles.web}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  web: { flex: 1, backgroundColor: '#000' },
});
