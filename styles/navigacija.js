export const opcijeZaglavlja = (boje) => ({
  headerStyle: { backgroundColor: boje.background },
  headerShadowVisible: false,
  headerTintColor: boje.text,
  headerTitleStyle: { color: boje.text, fontWeight: '600' },
});
