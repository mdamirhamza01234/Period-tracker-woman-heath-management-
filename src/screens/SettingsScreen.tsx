import React, { useState } from 'react';
import { Switch, Text, View } from 'react-native';
import { Alert } from '../utils/dialog';
import Constants from 'expo-constants';
import { useTranslation } from 'react-i18next';
import { Button } from '../components/Button';
import { Card, ScreenHeader, SectionTitle } from '../components/Card';
import { Chip } from '../components/Chip';
import { LanguagePicker } from '../components/LanguagePicker';
import { NumberStepper } from '../components/NumberStepper';
import { PinFlowModal, type PinFlowMode } from '../components/PinFlowModal';
import { Screen } from '../components/Screen';
import { UpdateModal } from '../components/UpdateModal';
import { COLORS } from '../constants/options';
import { useCycle, useSecurity, useSettings } from '../context';
import { CYCLE_LENGTH_RANGE, PERIOD_LENGTH_RANGE } from '../db/repository';
import { ReportFailure, exportDoctorReport } from '../utils/report';
import { authenticateWithBiometrics } from '../utils/security';
import { fetchLatestUpdate, updatesSupported, type UpdateInfo } from '../utils/updater';

const SWITCH_TRACK = { false: '#e7e5e4', true: '#fda4af' } as const;

export function SettingsScreen() {
  const { t } = useTranslation();
  const { settings, setLanguage, updateSettings, resetAllData } = useSettings();
  const { cycles, logs, stats, today } = useCycle();
  const { pinEnabled, biometricAvailable, disablePin, withLockSuspended } = useSecurity();

  const [pinMode, setPinMode] = useState<PinFlowMode | null>(null);
  const [exportCount, setExportCount] = useState<3 | 6>(3);
  const [exporting, setExporting] = useState(false);
  const [checking, setChecking] = useState(false);
  const [update, setUpdate] = useState<UpdateInfo | null>(null);

  const checkForUpdates = async () => {
    setChecking(true);
    try {
      const info = await fetchLatestUpdate();
      if (info) setUpdate(info);
      else Alert.alert(t('update.check'), t('update.upToDate'));
    } catch {
      Alert.alert(t('update.check'), t('update.checkFailed'));
    } finally {
      setChecking(false);
    }
  };

  const fail = (message: string) => Alert.alert(t('common.error'), message);

  const safely = async (action: () => Promise<void>, message = t('settings.saveError')) => {
    try {
      await action();
    } catch {
      fail(message);
    }
  };

  const onPinDone = (mode: PinFlowMode) => {
    setPinMode(null);
    if (mode === 'disable') void safely(() => updateSettings({ biometricEnabled: false }));
  };

  const toggleBiometric = (value: boolean) =>
    safely(async () => {
      if (value) {
        const ok = await withLockSuspended(() => authenticateWithBiometrics(t('lock.biometricPrompt'), t('common.cancel')));
        if (!ok) return;
      }
      await updateSettings({ biometricEnabled: value });
    });

  const exportPdf = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      await exportDoctorReport({ cycles, logs, stats, today, count: exportCount, withLockSuspended });
    } catch (e) {
      if (e instanceof ReportFailure && e.code === 'empty') fail(t('settings.exportEmpty'));
      else if (e instanceof ReportFailure && e.code === 'unavailable') fail(t('settings.shareUnavailable'));
      else fail(t('settings.exportError'));
    } finally {
      setExporting(false);
    }
  };

  const confirmDelete = () =>
    Alert.alert(t('settings.deleteTitle'), t('settings.deleteBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('settings.deleteConfirm'),
        style: 'destructive',
        onPress: () =>
          safely(async () => {
            await disablePin();
            await resetAllData();
          }, t('common.errorBody')),
      },
    ]);

  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <Screen menu>
      <ScreenHeader title={t('settings.title')} />

      <Card className="mb-4">
        <SectionTitle>🌐 {t('settings.language')}</SectionTitle>
        <LanguagePicker value={settings.language} onChange={(code) => void safely(() => setLanguage(code))} />
      </Card>

      <Card className="mb-4">
        <SectionTitle>🌸 {t('settings.cycleSettings')}</SectionTitle>
        <NumberStepper
          label={t('settings.cycleLength')}
          value={settings.cycleLength}
          min={CYCLE_LENGTH_RANGE.min}
          max={CYCLE_LENGTH_RANGE.max}
          format={(n) => t('common.days', { count: n })}
          onChange={(cycleLength) => void safely(() => updateSettings({ cycleLength }))}
        />
        <NumberStepper
          label={t('settings.periodLength')}
          value={settings.periodLength}
          min={PERIOD_LENGTH_RANGE.min}
          max={PERIOD_LENGTH_RANGE.max}
          format={(n) => t('common.days', { count: n })}
          onChange={(periodLength) => void safely(() => updateSettings({ periodLength }))}
        />
        <Text className="mt-1 text-xs leading-4 text-stone-500">{t('settings.cycleSettingsHint')}</Text>
      </Card>

      <Card className="mb-4">
        <SectionTitle>🔒 {t('settings.privacy')}</SectionTitle>
        <View className="flex-row items-center justify-between">
          <View className="flex-1 pr-3">
            <Text className="text-base font-semibold text-stone-800">{t('settings.appLock')}</Text>
            <Text className="mt-0.5 text-xs leading-4 text-stone-500">{t('settings.appLockHint')}</Text>
          </View>
          <Switch
            value={pinEnabled}
            onValueChange={(v) => setPinMode(v ? 'setup' : 'disable')}
            trackColor={SWITCH_TRACK}
            thumbColor={pinEnabled ? COLORS.rose500 : '#ffffff'}
            accessibilityLabel={t('settings.appLock')}
          />
        </View>

        {pinEnabled ? (
          <>
            <View className="mt-4 flex-row items-center justify-between border-t border-rose-100 pt-4">
              <View className="flex-1 pr-3">
                <Text className="text-base font-semibold text-stone-800">{t('settings.biometric')}</Text>
                {!biometricAvailable ? (
                  <Text className="mt-0.5 text-xs text-stone-500">{t('settings.biometricUnavailable')}</Text>
                ) : null}
              </View>
              <Switch
                value={settings.biometricEnabled && biometricAvailable}
                disabled={!biometricAvailable}
                onValueChange={(v) => void toggleBiometric(v)}
                trackColor={SWITCH_TRACK}
                thumbColor={settings.biometricEnabled ? COLORS.rose500 : '#ffffff'}
                accessibilityLabel={t('settings.biometric')}
              />
            </View>
            <Button title={t('settings.changePin')} variant="secondary" className="mt-4" onPress={() => setPinMode('change')} />
          </>
        ) : null}
      </Card>

      <Card className="mb-4">
        <SectionTitle>📄 {t('settings.export')}</SectionTitle>
        <Text className="mb-3 text-sm leading-5 text-stone-500">{t('settings.exportHint')}</Text>
        <View className="mb-4 flex-row" style={{ gap: 8 }}>
          {([3, 6] as const).map((n) => (
            <Chip key={n} label={t('settings.exportCycles', { count: n })} selected={exportCount === n} onPress={() => setExportCount(n)} />
          ))}
        </View>
        <Button
          title={exporting ? t('settings.exporting') : t('settings.exportButton')}
          emoji="📤"
          onPress={exportPdf}
          loading={exporting}
        />
      </Card>

      <Card className="mb-4">
        <SectionTitle>🗂️ {t('settings.data')}</SectionTitle>
        <Button title={t('settings.deleteAll')} variant="danger" onPress={confirmDelete} />
      </Card>

      <Card>
        <SectionTitle>ℹ️ {t('settings.about')}</SectionTitle>
        <Text className="text-sm leading-5 text-stone-600">{t('settings.aboutBody')}</Text>
        <Text className="mt-3 text-xs text-stone-400">{t('settings.version', { version })}</Text>
        {updatesSupported ? (
          <Button
            title={checking ? t('update.checking') : t('update.check')}
            variant="secondary"
            className="mt-3"
            loading={checking}
            onPress={() => void checkForUpdates()}
          />
        ) : null}
      </Card>
      <UpdateModal info={update} onClose={() => setUpdate(null)} />

      <PinFlowModal mode={pinMode} onClose={() => setPinMode(null)} onDone={onPinDone} />
    </Screen>
  );
}
