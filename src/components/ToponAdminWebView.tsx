import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';
import type {
  ShouldStartLoadRequest,
  WebViewErrorEvent,
  WebViewNavigation,
  WebViewProgressEvent,
} from 'react-native-webview/lib/WebViewTypes';

export const DEFAULT_ADMIN_URL = 'https://toponhair.vercel.app/admin';

const THEME = {
  background: '#141413',
  surface: '#1F1F1D',
  border: '#2E2E2B',
  textPrimary: '#F4EFE6',
  textMuted: '#A8A29A',
  accent: '#D4FF3F',
  accentText: '#141413',
  warmAccent: '#C45D3E',
} as const;

export interface ToponAdminWebViewProps {
  /** Target URL to render inside the WebView. Defaults to Topon Hair Admin. */
  url?: string;
}

const EXTERNAL_SCHEMES = ['tel:', 'mailto:', 'sms:', 'whatsapp:', 'geo:', 'intent:'];
const EXTERNAL_HOSTS = ['wa.me', 'api.whatsapp.com'];

function shouldOpenExternally(targetUrl: string): boolean {
  const lower = targetUrl.toLowerCase();
  if (EXTERNAL_SCHEMES.some((scheme) => lower.startsWith(scheme))) {
    return true;
  }

  try {
    const parsed = new URL(targetUrl);
    return EXTERNAL_HOSTS.includes(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function ToponAdminWebView({ url = DEFAULT_ADMIN_URL }: ToponAdminWebViewProps) {
  const webViewRef = useRef<WebView<object>>(null);
  const canGoBackRef = useRef(false);

  const [reloadKey, setReloadKey] = useState(0);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'android') {
      return;
    }

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canGoBackRef.current && webViewRef.current) {
        webViewRef.current.goBack();
        return true;
      }
      return false;
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const handleNavigationStateChange = useCallback((navState: WebViewNavigation) => {
    canGoBackRef.current = navState.canGoBack;
  }, []);

  const handleShouldStartLoadWithRequest = useCallback((request: ShouldStartLoadRequest) => {
    const targetUrl = request.url;
    if (!targetUrl) {
      return true;
    }

    if (shouldOpenExternally(targetUrl)) {
      Linking.openURL(targetUrl).catch(() => {
        // Ignore if no handler app is installed on device.
      });
      return false;
    }

    return true;
  }, []);

  const handleLoadStart = useCallback(() => {
    setIsLoading(true);
    setErrorMessage(null);
  }, []);

  const handleLoadProgress = useCallback((event: WebViewProgressEvent) => {
    setProgress(event.nativeEvent.progress);
  }, []);

  const handleLoadEnd = useCallback(() => {
    setIsLoading(false);
    setHasLoadedOnce(true);
    setProgress(1);
  }, []);

  const handleError = useCallback((event: WebViewErrorEvent) => {
    const description =
      event.nativeEvent.description || 'Unable to connect to Topon Hair Admin.';
    setErrorMessage(description);
    setIsLoading(false);
  }, []);

  const handleRetry = useCallback(() => {
    setErrorMessage(null);
    setIsLoading(true);
    if (webViewRef.current) {
      webViewRef.current.reload();
    } else {
      setReloadKey((prev) => prev + 1);
    }
  }, []);

  const handleResetHome = useCallback(() => {
    setErrorMessage(null);
    setIsLoading(true);
    setHasLoadedOnce(false);
    setReloadKey((prev) => prev + 1);
  }, []);

  const handleProcessTerminated = useCallback(() => {
    setReloadKey((prev) => prev + 1);
  }, []);

  return (
    <View style={styles.container}>
      {isLoading && progress > 0 && progress < 1 ? (
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressBar,
              { width: `${Math.max(8, Math.round(progress * 100))}%` },
            ]}
          />
        </View>
      ) : null}

      <WebView<object>
        key={`${url}-${reloadKey}`}
        ref={webViewRef}
        source={{ uri: url }}
        style={styles.webview}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
        cacheEnabled
        pullToRefreshEnabled
        allowsBackForwardNavigationGestures
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        setSupportMultipleWindows={false}
        allowFileAccess
        mixedContentMode="compatibility"
        startInLoadingState={false}
        onNavigationStateChange={handleNavigationStateChange}
        onShouldStartLoadWithRequest={handleShouldStartLoadWithRequest}
        onLoadStart={handleLoadStart}
        onLoadProgress={handleLoadProgress}
        onLoadEnd={handleLoadEnd}
        onError={handleError}
        onRenderProcessGone={handleProcessTerminated}
        onContentProcessDidTerminate={handleProcessTerminated}
      />

      {!hasLoadedOnce && !errorMessage ? (
        <View style={styles.overlay} pointerEvents="none">
          <View style={styles.brandBadge}>
            <Text style={styles.brandLetter}>T</Text>
            <View style={styles.brandDotOuter}>
              <View style={styles.brandDotInner} />
            </View>
          </View>
          <ActivityIndicator size="large" color={THEME.accent} style={styles.spinner} />
          <Text style={styles.loadingTitle}>Topon Hair Admin</Text>
          <Text style={styles.loadingSubtitle}>Connecting to studio dashboard…</Text>
        </View>
      ) : null}

      {errorMessage ? (
        <View style={styles.overlay}>
          <View style={styles.errorCard}>
            <Text style={styles.errorTitle}>Connection Interrupted</Text>
            <Text style={styles.errorBody}>
              Could not load the Topon Hair admin dashboard. Check your internet connection and
              try again.
            </Text>
            <Text style={styles.errorDetail} numberOfLines={3}>
              {errorMessage}
            </Text>

            <View style={styles.buttonRow}>
              <Pressable
                onPress={handleRetry}
                style={({ pressed }) => [
                  styles.primaryButton,
                  pressed && styles.buttonPressed,
                ]}
              >
                <Text style={styles.primaryButtonText}>Retry</Text>
              </Pressable>

              <Pressable
                onPress={handleResetHome}
                style={({ pressed }) => [
                  styles.secondaryButton,
                  pressed && styles.buttonPressed,
                ]}
              >
                <Text style={styles.secondaryButtonText}>Admin Home</Text>
              </Pressable>
            </View>
          </View>
        </View>
      ) : null}
    </View>
  );
}

export default ToponAdminWebView;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.background,
  },
  webview: {
    flex: 1,
    backgroundColor: THEME.background,
  },
  progressTrack: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: THEME.surface,
    zIndex: 20,
  },
  progressBar: {
    height: '100%',
    backgroundColor: THEME.accent,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: THEME.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    zIndex: 10,
  },
  brandBadge: {
    width: 72,
    height: 72,
    borderRadius: 18,
    backgroundColor: THEME.surface,
    borderWidth: 1,
    borderColor: THEME.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  brandLetter: {
    color: THEME.textPrimary,
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: -1,
  },
  brandDotOuter: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: THEME.warmAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandDotInner: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: THEME.accent,
  },
  spinner: {
    marginBottom: 14,
  },
  loadingTitle: {
    color: THEME.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  loadingSubtitle: {
    color: THEME.textMuted,
    fontSize: 13,
  },
  errorCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: THEME.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: THEME.border,
    padding: 24,
  },
  errorTitle: {
    color: THEME.textPrimary,
    fontSize: 19,
    fontWeight: '700',
    marginBottom: 8,
  },
  errorBody: {
    color: THEME.textMuted,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  errorDetail: {
    color: THEME.warmAccent,
    fontSize: 12,
    marginBottom: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: THEME.accent,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: THEME.accentText,
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: THEME.border,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: THEME.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  buttonPressed: {
    opacity: 0.8,
  },
});
