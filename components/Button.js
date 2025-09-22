import { Text, TouchableOpacity, View } from 'react-native';
import { theme } from '../theme';

export function Button({ label, onPress, tone = 'primary', disabled, style, icon }) {
  const bg = tone === 'primary' ? theme.colors.primary : tone === 'success' ? theme.colors.success : theme.colors.surface;
  const textColor = tone === 'primary' || tone === 'success' ? '#fff' : theme.colors.text;
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled}
      style={[{
        backgroundColor: disabled ? '#2A2F37' : bg,
        paddingHorizontal: theme.spacing.lg,
        paddingVertical: theme.spacing.sm,
        borderRadius: theme.radius.lg,
      }, style]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {icon ? <View style={{ marginRight: 4 }}>{icon}</View> : null}
        <Text style={{ color: disabled ? theme.colors.textMuted : textColor, fontWeight: '600' }}>{label}</Text>
      </View>
    </TouchableOpacity>
  );
}
