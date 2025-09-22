import { View, Text } from 'react-native';
import { theme } from '../theme';

export function Header({ title, subtitle }) {
  return (
    <View style={{ paddingHorizontal: theme.spacing.lg, paddingTop: theme.spacing.lg, paddingBottom: theme.spacing.md }}>
      <Text style={{ color: theme.colors.text, fontSize: 20, fontWeight: '700' }}>{title}</Text>
      {subtitle ? (
        <Text style={{ color: theme.colors.textMuted, marginTop: 4 }}>{subtitle}</Text>
      ) : null}
    </View>
  );
}
