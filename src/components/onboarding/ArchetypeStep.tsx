import { Pressable, ScrollView, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { AvatarHero, PrimaryButton, SectionLabel, Txt } from '@/components/ui';
import { ARCHETYPES, type ArchetypeDef } from '@/domain/defaults';
import type { StatKey } from '@/domain/stats';
import type { ArchetypeId } from '@/domain/types';
import { boxShadow, focusRing } from '@/theme/effects';
import { alpha, border, font, radius, surface, text } from '@/theme/tokens';
import { AURA_COLORS } from './config';
import { useSelectionScale } from './parts';

const PAD = 20;

export type ArchetypeStepProps = {
  archetype: ArchetypeId;
  aura: string;
  name: string;
  onPickArchetype: (id: ArchetypeId) => void;
  onPickAura: (color: string) => void;
  onChangeName: (name: string) => void;
  onContinue: () => void;
};

/** Step 3 — the form the player takes, and the colour it burns. */
export function ArchetypeStep({
  archetype,
  aura,
  name,
  onPickArchetype,
  onPickAura,
  onChangeName,
  onContinue,
}: ArchetypeStepProps) {
  const { width } = useWindowDimensions();
  const avatar = Math.min(width * 0.7, 260);

  return (
    <View style={styles.root} testID="onboarding-step-archetype">
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <Txt size={28} weight="bold" tracking={-0.6} center>
          Choose your form
        </Txt>

        <View style={styles.avatar}>
          <AvatarHero size={avatar} tier={3} color={aura} />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.cards}
          style={styles.cardsScroll}
        >
          {ARCHETYPES.map((a) => (
            <ArchetypeCard
              key={a.id}
              archetype={a}
              picked={a.id === archetype}
              aura={aura}
              onPress={() => onPickArchetype(a.id)}
            />
          ))}
        </ScrollView>

        <SectionLabel style={styles.label}>Signature aura</SectionLabel>
        <View style={styles.swatches}>
          {AURA_COLORS.map((color) => {
            const picked = color === aura;
            return (
              <Pressable
                key={color}
                testID={`aura-${color.replace('#', '')}`}
                accessibilityRole="radio"
                accessibilityState={{ selected: picked }}
                accessibilityLabel={`Aura colour ${color}`}
                onPress={() => onPickAura(color)}
                style={[
                  styles.swatch,
                  { backgroundColor: color },
                  picked
                    ? boxShadow(
                        `0px 0px 0px 2px ${surface.bg}, 0px 0px 0px 4px ${color}, 0px 0px 16px ${alpha(color, 0.6)}`
                      )
                    : boxShadow(`0px 0px 8px ${alpha(color, 0.33)}`),
                ]}
              />
            );
          })}
        </View>

        <SectionLabel style={styles.label}>Designation</SectionLabel>
        <TextInput
          testID="designation-input"
          accessibilityLabel="Your designation"
          value={name}
          onChangeText={onChangeName}
          placeholder="Hunter"
          placeholderTextColor={text.t4}
          selectionColor={aura}
          maxLength={24}
          autoCapitalize="words"
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={onContinue}
          style={[styles.input, { borderColor: name ? alpha(aura, 0.5) : border.base }]}
        />
        <Txt family="mono" size={10} color={text.t3} tracking={0.4} style={styles.hint}>
          The System addresses you by this name.
        </Txt>
      </ScrollView>

      <View style={styles.cta}>
        <PrimaryButton color={aura} onPress={onContinue} testID="archetype-continue">
          Continue →
        </PrimaryButton>
      </View>
    </View>
  );
}

function ArchetypeCard({
  archetype,
  picked,
  aura,
  onPress,
}: {
  archetype: ArchetypeDef;
  picked: boolean;
  aura: string;
  onPress: () => void;
}) {
  const scale = useSelectionScale(picked, 1.03);

  return (
    <Pressable
      testID={`archetype-${archetype.id}`}
      accessibilityRole="radio"
      accessibilityState={{ selected: picked }}
      accessibilityLabel={`${archetype.name}. ${archetype.tagline}`}
      onPress={onPress}
    >
      <Animated.View
        style={[
          styles.card,
          {
            backgroundColor: picked ? alpha(aura, 0.06) : surface.card,
            borderColor: picked ? alpha(aura, 0.6) : border.base,
          },
          picked && focusRing(alpha(aura, 0.1)),
          scale,
        ]}
      >
        <Txt size={20} color={picked ? aura : text.t2} center>
          {archetype.icon}
        </Txt>
        <Txt size={15} weight="bold" center style={styles.cardName}>
          {archetype.name}
        </Txt>
        <Txt family="mono" size={9} color={text.t3} tracking={0.4} center style={styles.cardTagline}>
          {archetype.tagline}
        </Txt>
        <Txt family="mono" size={10} color={archetype.color} tracking={0.4} center tabular>
          {bonusLine(archetype)}
        </Txt>
      </Animated.View>
    </Pressable>
  );
}

/** `+3 STR · +2 END` — the points the store adds on top of the assessment. */
function bonusLine(a: ArchetypeDef): string {
  return (Object.entries(a.bonus) as [StatKey, number][])
    .map(([stat, points]) => `+${points} ${stat}`)
    .join(' · ');
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: PAD,
    paddingTop: 12,
    paddingBottom: 20,
  },
  avatar: {
    alignItems: 'center',
    marginTop: 4,
  },
  cardsScroll: {
    marginHorizontal: -PAD,
    marginTop: 8,
  },
  cards: {
    gap: 8,
    paddingHorizontal: PAD,
    paddingVertical: 6,
  },
  card: {
    width: 132,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: radius.md,
    borderWidth: 1.5,
    gap: 2,
  },
  cardName: {
    marginTop: 2,
  },
  cardTagline: {
    marginBottom: 6,
  },
  label: {
    marginTop: 24,
    marginBottom: 12,
    textAlign: 'center',
  },
  swatches: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  swatch: {
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  input: {
    height: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    backgroundColor: surface.card,
    paddingHorizontal: 16,
    color: text.t1,
    fontFamily: font.geist.medium,
    fontSize: 16,
  },
  hint: {
    marginTop: 8,
  },
  cta: {
    paddingHorizontal: PAD,
    paddingTop: 8,
    paddingBottom: 8,
  },
});
