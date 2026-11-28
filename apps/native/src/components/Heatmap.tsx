import { activityByDay, type CounterEvent, dayKey } from '@repo/db';
import { Row, Stack, Text, useTheme } from '@repo/ui';
import { useMemo, useState } from 'react';
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native';

const CELL = 12;
const GAP = 3;
const DAY_LABEL_WIDTH = 24;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const HEATMAP_MAX_WEEKS = 53;

interface Cell {
  key: string;
  date: Date;
  count: number;
  future: boolean;
}

/** Bucket a count into 0–4 relative to the busiest day, like GitHub's graph. */
export function levelFor(count: number, max: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0 || max <= 0) return 0;
  return Math.min(4, Math.max(1, Math.ceil((count / max) * 4))) as 1 | 2 | 3 | 4;
}

/** Builds week columns (Sun→Sat) ending with the current week. */
export function buildWeeks(
  counts: Map<string, number>,
  weeks: number,
  today = new Date(),
): Cell[][] {
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const start = new Date(end);
  start.setDate(end.getDate() - end.getDay() - (weeks - 1) * 7);
  const out: Cell[][] = [];
  for (let w = 0; w < weeks; w++) {
    const col: Cell[] = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date(start);
      date.setDate(start.getDate() + w * 7 + d);
      const key = dayKey(date);
      col.push({ key, date, count: counts.get(key) ?? 0, future: date > end });
    }
    out.push(col);
  }
  return out;
}

/** Git-style contribution graph of counter presses per day. Fits its width. */
export function Heatmap({ events }: { events: readonly CounterEvent[] }) {
  const { colors, spacing } = useTheme();
  const [width, setWidth] = useState(0);
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  const weeks = Math.max(
    4,
    Math.min(HEATMAP_MAX_WEEKS, Math.floor((width - DAY_LABEL_WIDTH + GAP) / (CELL + GAP))),
  );
  const counts = useMemo(() => activityByDay(events), [events]);
  const columns = useMemo(() => buildWeeks(counts, weeks), [counts, weeks]);
  const max = useMemo(() => Math.max(0, ...counts.values()), [counts]);
  const visibleTotal = columns.flat().reduce((sum, c) => sum + c.count, 0);
  const activeDays = columns.flat().filter((c) => c.count > 0).length;

  return (
    <Stack gap={3}>
      <View
        onLayout={onLayout}
        accessible
        accessibilityRole="image"
        accessibilityLabel={`Activity graph: ${visibleTotal} presses on ${activeDays} days over the last ${weeks} weeks.`}
      >
        {width > 0 ? (
          <View>
            {/* Month labels */}
            <View style={[styles.months, { marginLeft: DAY_LABEL_WIDTH }]}>
              {columns.map((col, i) => {
                const first = col[0]!.date;
                const prev = columns[i - 1]?.[0]?.date;
                const show = !prev || prev.getMonth() !== first.getMonth();
                return (
                  <View key={col[0]!.key} style={{ width: CELL + GAP }}>
                    {show && i < columns.length - 2 ? (
                      <Text variant="caption" color="textSubtle" style={styles.month}>
                        {MONTHS[first.getMonth()]}
                      </Text>
                    ) : null}
                  </View>
                );
              })}
            </View>
            <View style={styles.grid}>
              <View style={{ width: DAY_LABEL_WIDTH, gap: GAP }}>
                {['', 'Mon', '', 'Wed', '', 'Fri', ''].map((label, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: fixed weekday rows
                  <View key={i} style={{ height: CELL, justifyContent: 'center' }}>
                    <Text variant="caption" color="textSubtle" style={styles.dayLabel}>
                      {label}
                    </Text>
                  </View>
                ))}
              </View>
              {columns.map((col) => (
                <View key={col[0]!.key} style={{ gap: GAP, marginRight: GAP }}>
                  {col.map((cell) => (
                    <View
                      key={cell.key}
                      style={[
                        styles.cell,
                        {
                          backgroundColor: cell.future
                            ? 'transparent'
                            : colors.heatmap[levelFor(cell.count, max)],
                        },
                      ]}
                    />
                  ))}
                </View>
              ))}
            </View>
          </View>
        ) : (
          <View style={{ height: 7 * (CELL + GAP) + 18 }} />
        )}
      </View>

      <Row justify="space-between" wrap gap={2} style={{ paddingLeft: DAY_LABEL_WIDTH }}>
        <Text variant="caption" color="textMuted">
          {visibleTotal} {visibleTotal === 1 ? 'press' : 'presses'} in the last {weeks} weeks
        </Text>
        <Row gap={1} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Text variant="caption" color="textSubtle" style={{ marginRight: spacing[1] }}>
            Less
          </Text>
          {colors.heatmap.map((c) => (
            <View key={c} style={[styles.cell, { backgroundColor: c }]} />
          ))}
          <Text variant="caption" color="textSubtle" style={{ marginLeft: spacing[1] }}>
            More
          </Text>
        </Row>
      </Row>
    </Stack>
  );
}

const styles = StyleSheet.create({
  months: { flexDirection: 'row', height: 18 },
  month: { position: 'absolute', fontSize: 11, lineHeight: 14, width: 40 },
  grid: { flexDirection: 'row' },
  dayLabel: { fontSize: 10, lineHeight: 12 },
  cell: { width: CELL, height: CELL, borderRadius: 3 },
});
