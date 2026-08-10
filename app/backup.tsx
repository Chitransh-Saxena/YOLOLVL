import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import { useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useCallback, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { Card, PrimaryButton, Screen, ScreenHeader, SectionHeading, SmallButton, Txt } from '@/components/ui';
import { dayKey, daysSince, relativeTime } from '@/domain/dates';
import { useAppStore } from '@/store/appStore';
import { alpha, border, layout, radius, status, text } from '@/theme/tokens';

type Feedback = { tone: 'ok' | 'error'; message: string } | null;

const STALE_AFTER_DAYS = 7;

export default function Backup() {
  const router = useRouter();

  const logs = useAppStore((s) => s.logs);
  const habits = useAppStore((s) => s.habits);
  const achievements = useAppStore((s) => s.achievements);
  const reflections = useAppStore((s) => s.reflections);
  const lastBackupDate = useAppStore((s) => s.settings.lastBackupDate);
  const exportState = useAppStore((s) => s.exportState);
  const importState = useAppStore((s) => s.importState);
  const updateSettings = useAppStore((s) => s.updateSettings);

  const [busy, setBusy] = useState<'export' | 'import' | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const stale = lastBackupDate ? daysSince(lastBackupDate) >= STALE_AFTER_DAYS : true;

  const doExport = useCallback(async () => {
    setBusy('export');
    setFeedback(null);
    try {
      const json = exportState();
      const filename = `yololvl-backup-${dayKey()}.json`;

      if (Platform.OS === 'web') {
        // No share sheet on web — hand the browser a download instead.
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = filename;
        anchor.click();
        URL.revokeObjectURL(url);
      } else {
        const file = new File(Paths.cache, filename);
        if (file.exists) file.delete();
        file.create();
        file.write(json);

        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(file.uri, {
            mimeType: 'application/json',
            dialogTitle: 'Export YoLvL backup',
          });
        }
      }

      updateSettings({ lastBackupDate: new Date().toISOString() });
      setFeedback({ tone: 'ok', message: `Exported ${filename}` });
    } catch (e) {
      setFeedback({
        tone: 'error',
        message: e instanceof Error ? e.message : 'Export failed.',
      });
    } finally {
      setBusy(null);
    }
  }, [exportState, updateSettings]);

  const doImport = useCallback(async () => {
    setBusy('import');
    setFeedback(null);
    try {
      const picked = await DocumentPicker.getDocumentAsync({
        type: 'application/json',
        copyToCacheDirectory: true,
      });

      if (picked.canceled || !picked.assets?.[0]) {
        setBusy(null);
        return;
      }

      const asset = picked.assets[0];
      const json =
        Platform.OS === 'web'
          ? await fetch(asset.uri).then((r) => r.text())
          : await new File(asset.uri).text();

      const result = importState(json);
      if (result.ok) {
        setFeedback({ tone: 'ok', message: 'Backup restored. Your progress is back.' });
      } else {
        setFeedback({ tone: 'error', message: result.error ?? 'Could not read that backup.' });
      }
    } catch (e) {
      setFeedback({
        tone: 'error',
        message: e instanceof Error ? e.message : 'Import failed.',
      });
    } finally {
      setBusy(null);
    }
  }, [importState]);

  return (
    <Screen glow particles={6} tabBarPadding={false} contentStyle={styles.content} testID="backup-screen">
      <ScreenHeader
        title="Backup"
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/settings'))}
      />

      <Card style={[styles.status, stale && styles.statusStale]}>
        <Txt family="mono" weight="semibold" size={11} tracking={1.4} uppercase color={stale ? status.warning : status.success}>
          {lastBackupDate ? (stale ? 'Backup is stale' : 'Backup current') : 'Never backed up'}
        </Txt>
        <Txt family="geist" size={13} color={text.t2} lineHeight={19} style={styles.statusBody}>
          {lastBackupDate
            ? `Last exported ${relativeTime(lastBackupDate)}. Your data lives only on this device — export regularly.`
            : 'Your data lives only on this device. If you lose the app, you lose the record. Export a copy.'}
        </Txt>
      </Card>

      <SectionHeading label="What gets saved" style={styles.heading} />
      <Card style={styles.counts}>
        <CountRow label="Activity logs" value={logs.length} />
        <CountRow label="Habits" value={habits.length} />
        <CountRow label="Achievements" value={achievements.length} />
        <CountRow label="Reflections" value={reflections.length} last />
      </Card>

      <View style={styles.actions}>
        <PrimaryButton testID="backup-export" disabled={busy !== null} onPress={doExport}>
          {busy === 'export' ? 'Exporting…' : 'Export backup'}
        </PrimaryButton>

        <SmallButton
          testID="backup-import"
          variant="outline"
          disabled={busy !== null}
          onPress={doImport}
          style={styles.importButton}
        >
          {busy === 'import' ? 'Importing…' : 'Import from file'}
        </SmallButton>
      </View>

      {feedback && (
        <View
          testID="backup-feedback"
          style={[
            styles.feedback,
            {
              borderColor: alpha(feedback.tone === 'ok' ? status.success : status.danger, 0.4),
              backgroundColor: alpha(feedback.tone === 'ok' ? status.success : status.danger, 0.07),
            },
          ]}
        >
          <Txt
            family="geist"
            size={13}
            lineHeight={19}
            color={feedback.tone === 'ok' ? status.success : status.danger}
          >
            {feedback.message}
          </Txt>
        </View>
      )}

      <Txt family="geist" size={12} color={text.t3} lineHeight={18} style={styles.note}>
        Importing replaces everything currently in the app. The file is plain JSON — you can read it,
        keep it anywhere, and restore it on any device running YoLvL.
      </Txt>
    </Screen>
  );
}

function CountRow({ label, value, last }: { label: string; value: number; last?: boolean }) {
  return (
    <View style={[styles.countRow, last && styles.countRowLast]}>
      <Txt family="geist" size={14} color={text.t1}>
        {label}
      </Txt>
      <Txt family="mono" weight="semibold" size={14} color={text.t2} tabular>
        {value}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: 40,
  },
  status: {
    marginTop: 12,
  },
  statusStale: {
    borderColor: alpha(status.warning, 0.35),
  },
  statusBody: {
    marginTop: 6,
  },
  heading: {
    marginTop: 28,
  },
  counts: {
    marginTop: 12,
    paddingVertical: 0,
  },
  countRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: border.base,
  },
  countRowLast: {
    borderBottomWidth: 0,
  },
  actions: {
    marginTop: 28,
    gap: 12,
  },
  importButton: {
    alignSelf: 'center',
  },
  feedback: {
    marginTop: 16,
    padding: 14,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  note: {
    marginTop: 24,
  },
});
