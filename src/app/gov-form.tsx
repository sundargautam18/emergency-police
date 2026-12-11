import { router, Stack, useFocusEffect, useLocalSearchParams, usePreventRemove } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Alert, BackHandler, Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView, type WebViewNavigation, type WebViewProps } from 'react-native-webview';

import { Button, Icon, IconButton, Row, T } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import type { LogEntry } from '@/lib/log';
import { prefillScript, takePrefill } from '@/lib/prefill';
import { KEYS, useStored } from '@/lib/storage';

// webview 14's `class WebView<P = undefined>` makes props resolve to `never` under TS 6
// (`WebViewProps & undefined`). Runtime is unaffected; re-type it as a function component.
const Web = WebView as unknown as React.ComponentType<WebViewProps & { ref?: React.Ref<WebView> }>;

/**
 * Generic viewer for an official government form/portal. Opens the real site in a WebView
 * so phone OTP, dropdowns, file upload and validation are all handled by the government itself.
 * Params: `url` (the official page), `title` (header) and `owner` (the office that receives it, for the log).
 * On leaving it asks whether the form was sent; if so it saves a Police log entry so it can be followed up.
 */
export default function GovFormScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { url, title, owner } = useLocalSearchParams<{ url: string; title?: string; owner?: string }>();
  const ref = useRef<WebView>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const canGoBack = useRef(false);
  // Values handed over by the report screen, typed into the page once after the first load.
  const [prefill] = useState(takePrefill);
  const prefilled = useRef(false);
  const [filled, setFilled] = useState<{ fields: number; files: number } | null>(null);
  const [hintOpen, setHintOpen] = useState(true);
  const [, setLog] = useStored<LogEntry[]>(KEYS.log, []);
  const [asked, setAsked] = useState(false);

  // Leaving the form: ask once whether it was sent, and if so record it in the Police log, filled in.
  usePreventRemove(!!url && !error && !asked, ({ repeat }) => {
    const name = title ?? 'the form';
    Alert.alert('Did you send it?', `If you submitted ${name}, it is saved in your Police log with the time, so you can follow it up.`, [
      {
        text: 'Not yet',
        style: 'cancel',
        onPress: () => {
          setAsked(true);
          repeat();
        },
      },
      {
        text: 'Yes, I sent it',
        onPress: () => {
          const entry: LogEntry = {
            id: String(Date.now()),
            at: new Date().toISOString(),
            how: 'Online form',
            station: owner || name,
            officer: '',
            regNo: '',
            response: `Submitted online: ${name}`,
          };
          setLog((prev) => [entry, ...prev]);
          setAsked(true);
          repeat();
          // Opens the saved entry so the complaint / registration number from the site can be added.
          router.push({ pathname: '/log-entry', params: { id: entry.id } });
        },
      },
    ]);
  });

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

  const onLoadEnd = () => {
    setLoading(false);
    if (prefill && !prefilled.current) {
      prefilled.current = true;
      ref.current?.injectJavaScript(prefillScript(prefill));
    }
  };

  const onMessage = ({ nativeEvent }: { nativeEvent: { data: string } }) => {
    try {
      const msg = JSON.parse(nativeEvent.data) as { prefilled?: number; attached?: number };
      if (typeof msg.prefilled === 'number') setFilled({ fields: msg.prefilled, files: msg.attached ?? 0 });
    } catch {}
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
      <Stack.Screen
        options={{
          title: title ?? 'Official form',
          headerRight: () => (
            <IconButton icon="open-in-new" label="Open in browser" size={36} onPress={() => WebBrowser.openBrowserAsync(url)} />
          ),
        }}
      />
      {prefill && hintOpen ? (
        <View style={{ backgroundColor: theme.primarySoft, paddingHorizontal: 16, paddingVertical: 10, gap: 4 }}>
          <Row gap={8} style={{ alignItems: 'flex-start' }}>
            <Icon name="information" size={18} color={theme.primary} style={{ marginTop: 2 }} />
            <T v="caption" style={{ flex: 1 }}>
              {!filled || !Object.keys(prefill.fields).length ? '' : filled.fields ? 'Your details are filled in. ' : 'Could not fill the form automatically: type your details in. '}
              {filled && prefill.files && Object.keys(prefill.files).length
                ? filled.files
                  ? 'The photo is attached. '
                  : 'The photo could not be attached: pick it yourself in “अपलोड फाईल”. '
                : ''}
              {prefill.hint}
            </T>
            <IconButton icon="close" label="Hide" size={28} onPress={() => setHintOpen(false)} />
          </Row>
        </View>
      ) : null}
      <Web
        ref={ref}
        source={{ uri: url }}
        onNavigationStateChange={onNavChange}
        onLoadEnd={onLoadEnd}
        onMessage={onMessage}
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
