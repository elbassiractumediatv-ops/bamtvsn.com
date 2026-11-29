import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { WebView } from 'react-native-webview';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ArticleRoute() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const url = `https://www.bamtvsn.com/actualites/${encodeURIComponent(String(slug || ''))}`;
  return <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
    <WebView source={{ uri: url }} javaScriptEnabled domStorageEnabled sharedCookiesEnabled />
  </SafeAreaView>;
}
