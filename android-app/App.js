import React, { useRef, useState, useEffect } from 'react';
import { BackHandler, View, Text, Pressable, ActivityIndicator, StatusBar, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

const APP_URL = 'https://g-creative-ai-zts90x.v2.appdeploy.ai/';

export default function App() {
  const web = useRef(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canGoBack && web.current) { web.current.goBack(); return true; }
      return false;
    });
    return () => sub.remove();
  }, [canGoBack]);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#101310" />
      {failed ? (
        <View style={styles.error}>
          <Text style={styles.title}>G-Creative AI</Text>
          <Text style={styles.message}>Ba a iya bude app ba. Duba internet sannan ka sake gwadawa.</Text>
          <Pressable style={styles.button} onPress={() => { setFailed(false); setLoading(true); web.current?.reload(); }}>
            <Text style={styles.buttonText}>Sake gwadawa</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <WebView
            ref={web}
            source={{ uri: APP_URL }}
            onLoadStart={() => setLoading(true)}
            onLoadEnd={() => setLoading(false)}
            onError={() => { setLoading(false); setFailed(true); }}
            onHttpError={(event) => { if (event.nativeEvent.statusCode >= 500) setFailed(true); }}
            onNavigationStateChange={(state) => setCanGoBack(state.canGoBack)}
            javaScriptEnabled
            domStorageEnabled
            sharedCookiesEnabled
            thirdPartyCookiesEnabled
            setSupportMultipleWindows={false}
            allowsBackForwardNavigationGestures
            originWhitelist={['https://*']}
            style={styles.web}
          />
          {loading && <View style={styles.loading}><ActivityIndicator size="large" color="#c6f36a" /><Text style={styles.loadingText}>Ana bude G-Creative AI...</Text></View>}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root:{flex:1,backgroundColor:'#101310'},
  web:{flex:1,backgroundColor:'#101310'},
  loading:{position:'absolute',left:0,right:0,top:0,bottom:0,backgroundColor:'#101310',alignItems:'center',justifyContent:'center'},
  loadingText:{color:'#d8ded1',marginTop:14,fontSize:14},
  error:{flex:1,alignItems:'center',justifyContent:'center',padding:28},
  title:{fontSize:26,fontWeight:'800',color:'#c6f36a',marginBottom:12},
  message:{fontSize:15,lineHeight:23,color:'#e7e9e1',textAlign:'center',marginBottom:22},
  button:{backgroundColor:'#c6f36a',paddingHorizontal:24,paddingVertical:13,borderRadius:8},
  buttonText:{color:'#172014',fontWeight:'800'}
});
