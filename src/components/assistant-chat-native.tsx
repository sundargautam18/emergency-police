import * as Device from 'expo-device';
import { useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, TextInput, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { models, setTelemetryEnabled, useLLMChatSession } from 'react-native-executorch';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Card, EmptyState, Icon, IconTile, T, tap } from '@/components/ui';
import { POLICE_EMERGENCY } from '@/constants/emergency';
import { Font, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { AI_DOWNLOAD_SIZE, MIN_AI_MEMORY_BYTES, SUGGESTIONS, SYSTEM_PROMPT } from '@/lib/assistant';
import { call } from '@/lib/geo';
import { KEYS, useStored } from '@/lib/storage';

// Keep the app fully private: no anonymous download pings.
setTelemetryEnabled(false);

const MODEL = models.llm.GEMMA4_E2B.DEFAULT;
const SESSION_OPTIONS = {
  initialMessages: [{ role: 'system', content: SYSTEM_PROMPT }] as const,
  generationConfig: { maxNewTokens: 512, enableThinking: false },
};

type Msg = { id: number; role: 'user' | 'assistant'; text: string };

export default function AssistantChat() {
  const [optIn, setOptIn] = useStored<boolean>(KEYS.aiOptIn, false);
  const [attempt, setAttempt] = useState(0);
  if (!optIn) return <DownloadPrompt onAccept={() => setOptIn(true)} />;
  return <Chat key={attempt} onRetry={() => setAttempt((a) => a + 1)} />;
}

function DownloadPrompt({ onAccept }: { onAccept: () => void }) {
  const lowMemory = Device.totalMemory != null && Device.totalMemory < MIN_AI_MEMORY_BYTES;
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}>
      <EmptyState
        art={<IconTile icon="robot-outline" size={64} />}
        title="Offline AI helper"
        body={`Ask questions about police, rights and missing-person reports. Runs fully on your phone with Google Gemma 4: free, private, and works without internet after a one-time ${AI_DOWNLOAD_SIZE} download. Use Wi-Fi.`}>
        {lowMemory ? (
          <T v="caption" color="#B45309" style={{ textAlign: 'center' }}>
            This phone has little memory. The helper may be slow or close the app.
          </T>
        ) : null}
        <Button label={`Download (${AI_DOWNLOAD_SIZE})`} icon="download" onPress={onAccept} />
      </EmptyState>
    </View>
  );
}

function Chat({ onRetry }: { onRetry: () => void }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const session = useLLMChatSession(MODEL, SESSION_OPTIONS);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const list = useRef<FlatList<Msg>>(null);
  const nextId = useRef(0);

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy || !session.sendMessage) return;
    tap();
    setInput('');
    const replyId = nextId.current + 1;
    nextId.current += 2;
    setMessages((m) => [...m, { id: replyId - 1, role: 'user', text: q }, { id: replyId, role: 'assistant', text: '' }]);
    setBusy(true);
    const append = (token: string) =>
      setMessages((m) => m.map((x) => (x.id === replyId ? { ...x, text: x.text + token } : x)));
    try {
      await session.sendMessage(q, append);
    } catch (e) {
      append(`\n\n⚠ ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  }

  if (session.error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}>
        <EmptyState art={<IconTile icon="alert-circle-outline" tone="red" size={64} />} title="Could not load the AI" body={session.error.message}>
          <Button label="Try again" icon="refresh" onPress={onRetry} />
        </EmptyState>
      </View>
    );
  }

  if (!session.isReady) {
    const downloading = session.downloadProgress < 100;
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 12 }}>
        <ActivityIndicator size="large" color={theme.primary} />
        <T v="h3">{downloading ? `Downloading… ${session.downloadProgress.toFixed(0)}%` : 'Starting the AI…'}</T>
        <T muted style={{ textAlign: 'center' }}>
          {downloading ? 'Keep the app open. This happens only once.' : 'This takes a few seconds.'}
        </T>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <Pressable
        onPress={() => call(POLICE_EMERGENCY)}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, backgroundColor: theme.dangerSoft }}>
        <Icon name="phone-alert" size={18} color={theme.danger} />
        <T v="label" color={theme.danger}>
          In danger now? Call {POLICE_EMERGENCY}. The AI can make mistakes.
        </T>
      </Pressable>

      <FlatList
        ref={list}
        data={messages}
        keyExtractor={(m) => String(m.id)}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}
        contentContainerStyle={{ padding: 16, gap: 10, flexGrow: 1 }}
        ListEmptyComponent={
          <View style={{ gap: 10 }}>
            <T muted>Try asking:</T>
            {SUGGESTIONS.map((s) => (
              <Card key={s} onPress={() => send(s)}>
                <T>{s}</T>
              </Card>
            ))}
          </View>
        }
        renderItem={({ item }) => {
          const mine = item.role === 'user';
          return (
            <View
              style={{
                alignSelf: mine ? 'flex-end' : 'flex-start',
                maxWidth: '85%',
                backgroundColor: mine ? theme.primary : theme.surface,
                borderRadius: Radius.md,
                borderCurve: 'continuous',
                paddingHorizontal: 14,
                paddingVertical: 10,
              }}>
              {item.text ? (
                <T selectable color={mine ? theme.onPrimary : undefined}>
                  {item.text.trim()}
                </T>
              ) : (
                <ActivityIndicator color={theme.primary} />
              )}
            </View>
          );
        }}
      />

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-end',
          gap: 10,
          paddingHorizontal: 16,
          paddingTop: 10,
          paddingBottom: insets.bottom + 10,
          backgroundColor: theme.surface,
          borderTopWidth: 1,
          borderTopColor: theme.border,
        }}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Ask in Nepali or English…"
          placeholderTextColor={theme.textMuted}
          multiline
          style={{
            flex: 1,
            maxHeight: 120,
            color: theme.text,
            fontFamily: Font.regular,
            fontSize: 16,
            backgroundColor: theme.surfaceAlt,
            borderRadius: Radius.md,
            paddingHorizontal: 14,
            paddingVertical: 10,
          }}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={busy ? 'Stop' : 'Send'}
          onPress={() => (busy ? session.stop?.() : send(input))}
          style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={busy ? 'stop' : 'send'} size={20} color={theme.onPrimary} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
