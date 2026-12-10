import React, { useEffect, useRef, useState } from 'react';
import { BackHandler, ActivityIndicator, View, Text, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

const APP_URL = 'https://g-creative-ai-zts90x.v2.appdeploy.ai/';

export default function App() {
  const webView = useRef<WebView>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canGoBack) {
        webView.current?.goBack();
        return true;
      }
      return false;
    });
    return () => subscription.remove();
  }, [canGoBack]);

  return (
    <View style={styles.container}>
      <WebView
        ref={webView}
        source={{ uri: APP_URL }}
        style={styles.webview}
        javaScriptEnabled
        domStorageEnabled
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
        setSupportMultipleWindows={false}
        allowsBackForwardNavigationGestures
        onNavigationStateChange={(state) => setCanGoBack(state.canGoBack)}
        onError={() => setFailed(true)}
        onHttpError={(event) => {
          if (event.nativeEvent.statusCode >= 500) setFailed(true);
        }}
        startInLoadingState
        renderLoading={() => (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color="#b7f34a" />
            <Text style={styles.loadingText}>G-Creative AI Studio</Text>
          </View>
        )}
      />
      {failed && (
        <View style={styles.error}>
          <Text style={styles.errorTitle}>Ba a iya haɗawa da app ba.</Text>
          <Text style={styles.errorText}>Duba internet sannan ka sake buɗe app ɗin.</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#10110f' },
  webview: { flex: 1, backgroundColor: '#10110f' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#10110f' },
  loadingText: { color: '#b7f34a', marginTop: 12, fontWeight: '600' },
  error: { position: 'absolute', bottom: 24, left: 16, right: 16, padding: 14, backgroundColor: '#242424', borderRadius: 12 },
  errorTitle: { color: '#fff', fontWeight: '700', marginBottom: 4 },
  errorText: { color: '#ddd' }
});
