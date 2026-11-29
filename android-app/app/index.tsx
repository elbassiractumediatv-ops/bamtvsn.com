import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Linking, Platform, Pressable, RefreshControl, Text, View, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

const SITE = process.env.EXPO_PUBLIC_SITE_URL || 'https://www.bamtvsn.com';
const ORIGIN = new URL(SITE).origin;

export default function HomeScreen() {
  const web = useRef<WebView>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const onBack = useCallback(() => {
    if (canGoBack && web.current) { web.current.goBack(); return true; }
    return false;
  }, [canGoBack]);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', onBack);
    return () => sub.remove();
  }, [onBack]);

  const refresh = () => { setFailed(false); setRefreshing(true); web.current?.reload(); };

  return <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF' }} edges={['top','bottom']}>
    <StatusBar style="dark" backgroundColor="#FFFFFF" />
    {failed ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28 }}>
      <Text style={{ fontSize: 22, fontWeight: '900', color: '#087A3D', marginBottom: 10 }}>BAM TV SN</Text>
      <Text style={{ color: '#263238', textAlign: 'center', fontSize: 16, marginBottom: 18 }}>Connexion impossible. Vérifiez votre connexion Internet puis réessayez.</Text>
      <Pressable onPress={refresh} style={{ backgroundColor: '#087A3D', paddingHorizontal: 24, paddingVertical: 13, borderRadius: 10 }}><Text style={{ color: '#FFFFFF', fontWeight: '800' }}>Réessayer</Text></Pressable>
    </View> : <>
      {loading && <View style={{ position: 'absolute', zIndex: 2, top: 0, left: 0, right: 0, height: 3, backgroundColor: '#E8F3EC' }}><View style={{ height: 3, width: '45%', backgroundColor: '#087A3D' }} /></View>}
      <WebView ref={web} source={{ uri: SITE }} style={{ flex: 1, backgroundColor: '#FFFFFF' }}
        javaScriptEnabled domStorageEnabled sharedCookiesEnabled thirdPartyCookiesEnabled
        allowsBackForwardNavigationGestures setSupportMultipleWindows={false}
        pullToRefreshEnabled={Platform.OS === 'android'}
        onRefresh={() => { setRefreshing(true); web.current?.reload(); }}
        onLoadStart={() => { setLoading(true); setFailed(false); }}
        onLoadEnd={() => { setLoading(false); setRefreshing(false); }}
        onNavigationStateChange={s => setCanGoBack(s.canGoBack)}
        onError={() => { setLoading(false); setRefreshing(false); setFailed(true); }}
        onHttpError={e => { if (e.nativeEvent.statusCode >= 500) { setLoading(false); setFailed(true); } }}
        onShouldStartLoadWithRequest={request => {
          const url = request.url;
          if (url.startsWith('about:') || url.startsWith('data:')) return true;
          try {
            const parsed = new URL(url);
            if (parsed.origin === ORIGIN || parsed.hostname.endsWith('.bamtvsn.com')) return true;
            if (['http:', 'https:', 'mailto:', 'tel:'].includes(parsed.protocol)) {
              Linking.openURL(url).catch(() => {});
              return false;
            }
          } catch {}
          return false;
        }}
        renderLoading={() => <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color="#087A3D" size="large" /></View>}
      />
    </>}
  </SafeAreaView>;
}
