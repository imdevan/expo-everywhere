import { Card, Text } from '@repo/ui';

export function StatTile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card accessible accessibilityLabel={`${label}: ${value}${hint ? `, ${hint}` : ''}`}>
      <Text variant="caption" color="textMuted">
        {label}
      </Text>
      <Text variant="title" tabular>
        {value}
      </Text>
      {hint ? (
        <Text variant="caption" color="textSubtle">
          {hint}
        </Text>
      ) : null}
    </Card>
  );
}
