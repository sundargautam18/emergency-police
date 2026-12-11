import { Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView, type WebViewNavigation, type WebViewProps } from 'react-native-webview';

import { Button, Icon, T } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';

// webview 14's `class WebView<P = undefined>` makes props resolve to `never` under TS 6
// (`WebViewProps & undefined`). Runtime is unaffected; re-type it as a function component.
const Web = WebView as unknown as React.ComponentType<WebViewProps & { ref?: React.Ref<WebView> }>;

/**
 * Generic viewer for an official government form/portal. Opens the real site in a WebView
 * so phone OTP, dropdowns, file upload and validation are all handled by the government itself.
 * Params: `url` (the official page) and `title` (header, set by the Stack from the registry).
 */
export default function GovFormScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { url, title } = useLocalSearchParams<{ url: string; title?: string }>();
  const ref = useRef<WebView>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const canGoBack = useRef(false);

  // Android hardware back navigates within the form before leaving the screen.
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== 'android') return;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        if (canGoBack.current) {
          ref.current?.goBack();
          return true;
        }
        return false;
      });
      return () => sub.remove();
    }, []),
  );

  const onNavChange = (nav: WebViewNavigation) => {
    canGoBack.current = nav.canGoBack;
  };

  const reload = () => {
    setError(false);
    setLoading(true);
    ref.current?.reload();
  };

  if (!url) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.bg, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
        <T muted>No form address was provided.</T>
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.bg, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16 }}>
        <Icon name="wifi-off" size={48} color={theme.textMuted} />
        <T v="h2" style={{ textAlign: 'center' }}>
          Could not load the form
        </T>
        <T muted style={{ textAlign: 'center' }}>
          Check your internet connection and try again, or open it in your browser.
        </T>
        <View style={{ alignSelf: 'stretch', gap: 10, marginTop: 8 }}>
          <Button label="Try again" icon="refresh" onPress={reload} />
          <Button label="Open in browser" icon="open-in-new" variant="outline" onPress={() => WebBrowser.openBrowserAsync(url)} />
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg, paddingBottom: insets.bottom }}>
      <Stack.Screen options={{ title: title ?? 'Official form' }} />
      <Web
        ref={ref}
        source={{ uri: url }}
        onNavigationStateChange={onNavChange}
        onLoadEnd={() => setLoading(false)}
        onError={() => setError(true)}
        onHttpError={({ nativeEvent }) => {
          if (nativeEvent.statusCode >= 500) setError(true);
        }}
        allowsBackForwardNavigationGestures
        allowFileAccess
        allowsInlineMediaPlayback
        // Image/video evidence upload needs camera on Android capture; gallery works without.
        mediaCapturePermissionGrantType="grant"
        style={{ flex: 1, backgroundColor: theme.bg }}
      />
      {loading ? (
        <View style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.bg, gap: 12 }}>
          <ActivityIndicator size="large" color={theme.primary} />
          <T muted>Loading official form…</T>
        </View>
      ) : null}
    </View>
  );
}
