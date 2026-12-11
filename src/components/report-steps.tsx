import { useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { Button, Card, Icon, Row, T, tap } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';

export type Step = {
  id: string;
  title: string;
  /** One line under the title, shown even when folded. */
  summary: string;
  done: boolean;
  /** Body and buttons, shown when the step is open. */
  body: ReactNode;
  /** Shown as a "Mark done" / "Undo" link when the step can't tell by itself. */
  onToggleDone?: () => void;
};

/**
 * Numbered checklist. The first unfinished step is open and marked "Do this now";
 * the rest fold to one line and open on tap, so there is always one obvious next action.
 */
export function ReportSteps({ steps }: { steps: Step[] }) {
  const theme = useTheme();
  const current = steps.findIndex((s) => !s.done);
  const [open, setOpen] = useState<string | null>(null);
  const openId = open ?? steps[current]?.id ?? null;
  const doneCount = steps.filter((s) => s.done).length;

  return (
    <View style={{ gap: 10 }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <T v="h2">What to do now</T>
        <T v="label" muted>
          {doneCount} of {steps.length} done
        </T>
      </Row>
      {steps.map((s, i) => {
        const isOpen = s.id === openId;
        const isCurrent = i === current;
        const circle = s.done ? theme.success : isCurrent ? theme.danger : theme.surfaceAlt;
        return (
          <Card
            key={s.id}
            style={{
              gap: 12,
              borderWidth: isCurrent ? 2 : 0,
              borderColor: isCurrent ? theme.danger : 'transparent',
              opacity: s.done && !isOpen ? 0.75 : 1,
            }}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
              onPress={() => {
                tap();
                setOpen(isOpen ? '' : s.id);
              }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: circle, alignItems: 'center', justifyContent: 'center' }}>
                {s.done ? (
                  <Icon name="check" size={18} color="#FFFFFF" />
                ) : (
                  <T v="label" color={isCurrent ? '#FFFFFF' : theme.textMuted}>
                    {i + 1}
                  </T>
                )}
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                {isCurrent ? (
                  <T v="caption" color={theme.danger}>
                    DO THIS NOW
                  </T>
                ) : null}
                <T v="h3" style={s.done ? { textDecorationLine: 'line-through' } : undefined}>
                  {s.title}
                </T>
                {!isOpen ? (
                  <T v="caption" muted numberOfLines={1}>
                    {s.summary}
                  </T>
                ) : null}
              </View>
              <Icon name={isOpen ? 'chevron-up' : 'chevron-down'} size={22} color={theme.textMuted} />
            </Pressable>
            {isOpen ? (
              <View style={{ gap: 10 }}>
                {s.body}
                {s.onToggleDone ? (
                  <Button
                    label={s.done ? 'Not done yet' : 'I have done this'}
                    icon={s.done ? 'undo' : 'check'}
                    variant={s.done ? 'ghost' : 'outline'}
                    onPress={() => {
                      s.onToggleDone?.();
                      setOpen(null);
                    }}
                  />
                ) : null}
              </View>
            ) : null}
          </Card>
        );
      })}
    </View>
  );
}
