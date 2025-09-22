import { View } from 'react-native';
import { theme } from '../theme';

export function Section({ children, style }) {
  return (
    <View style={[{ backgroundColor: theme.colors.surface, borderRadius: theme.radius.lg, padding: theme.spacing.lg }, style]}>
      {children}
    </View>
  );
}
