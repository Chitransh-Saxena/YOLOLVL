import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { ChevronRight, PrimaryButton, SectionLabel, SmallButton, Txt } from '@/components/ui';
import { boxShadow } from '@/theme/effects';
import { border, font, radius, surface, text } from '@/theme/tokens';

export type MenuItem = {
  key: string;
  label: string;
  onPress: () => void;
};

/**
 * The overflow "…" menu. Anchored under the header button rather than centred,
 * so it reads as belonging to the control that opened it.
 */
export function OverflowMenu({
  visible,
  top,
  items,
  onClose,
}: {
  visible: boolean;
  /** Distance from the top of the screen to the menu's top edge. */
  top: number;
  items: MenuItem[];
  onClose: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        testID="character-menu-backdrop"
        accessibilityRole="button"
        accessibilityLabel="Close menu"
        onPress={onClose}
        style={styles.scrim}
      />
      <View style={[styles.menu, { top }, boxShadow('0px 12px 32px rgba(0,0,0,0.55)')]}>
        {items.map((item, i) => (
          <Pressable
            key={item.key}
            testID={`character-menu-${item.key}`}
            accessibilityRole="menuitem"
            accessibilityLabel={item.label}
            onPress={item.onPress}
            style={({ pressed }) => [
              styles.menuRow,
              i > 0 && styles.menuDivider,
              pressed && styles.menuRowPressed,
            ]}
          >
            <Txt family="geist" weight="medium" size={14} color={text.t1}>
              {item.label}
            </Txt>
            <ChevronRight size={16} />
          </Pressable>
        ))}
      </View>
    </Modal>
  );
}

const MAX_NAME = 24;

export function RenameDialog({
  visible,
  initialName,
  onCancel,
  onSubmit,
}: {
  visible: boolean;
  initialName: string;
  onCancel: () => void;
  onSubmit: (name: string) => void;
}) {
  const [value, setValue] = useState(initialName);

  // Re-seed the field each time the dialog opens. Adjusting state during render
  // on a changed prop is the sanctioned pattern; doing it in an effect would
  // commit an extra render with the stale value on screen.
  const [wasVisible, setWasVisible] = useState(visible);
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) setValue(initialName);
  }

  const trimmed = value.trim();
  const submit = () => {
    if (trimmed) onSubmit(trimmed);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable
        testID="character-rename-backdrop"
        accessibilityRole="button"
        accessibilityLabel="Dismiss"
        onPress={onCancel}
        style={styles.scrim}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.dialogWrap}
        pointerEvents="box-none"
      >
        <View style={styles.dialog}>
          <SectionLabel>RENAME HUNTER</SectionLabel>
          <TextInput
            testID="character-rename-input"
            accessibilityLabel="Hunter name"
            value={value}
            onChangeText={setValue}
            onSubmitEditing={submit}
            autoFocus
            selectTextOnFocus
            maxLength={MAX_NAME}
            returnKeyType="done"
            placeholder="Hunter"
            placeholderTextColor={text.t4}
            selectionColor={text.t1}
            style={styles.input}
          />
          <View style={styles.dialogActions}>
            <SmallButton onPress={onCancel} testID="character-rename-cancel">
              Cancel
            </SmallButton>
            <PrimaryButton
              full={false}
              height={44}
              disabled={!trimmed}
              onPress={submit}
              testID="character-rename-save"
            >
              Save
            </PrimaryButton>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  menu: {
    position: 'absolute',
    right: 20,
    width: 210,
    borderRadius: radius.md,
    backgroundColor: surface.elev,
    borderWidth: 1,
    borderColor: border.base,
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 46,
    paddingHorizontal: 14,
  },
  menuRowPressed: {
    backgroundColor: surface.card,
  },
  menuDivider: {
    borderTopWidth: 1,
    borderTopColor: border.base,
  },
  dialogWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  dialog: {
    gap: 14,
    padding: 20,
    borderRadius: radius.lg,
    backgroundColor: surface.card,
    borderWidth: 1,
    borderColor: border.base,
  },
  input: {
    height: 50,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    backgroundColor: surface.inset,
    borderWidth: 1,
    borderColor: border.base,
    fontFamily: font.geist.semibold,
    fontSize: 16,
    color: text.t1,
  },
  dialogActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
  },
});
