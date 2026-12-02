import React, { useState } from 'react';
import { Modal, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { downloadAndInstall, openDownloadLink, type UpdateInfo } from '../utils/updater';
import { Button } from './Button';

interface Props {
  info: UpdateInfo | null;
  onClose: () => void;
}

export function UpdateModal({ info, onClose }: Props) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!info) return null;

  const install = async () => {
    setBusy(true);
    setFailed(false);
    try {
      await downloadAndInstall(info);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal transparent animationType="fade" visible onRequestClose={busy ? undefined : onClose}>
      <View className="flex-1 items-center justify-center bg-black/40 px-6">
        <View className="w-full rounded-3xl bg-white p-6">
          <Text className="text-4xl text-center mb-2">🚀</Text>
          <Text className="text-xl font-bold text-stone-800 text-center">{t('update.title')}</Text>
          <Text className="mt-2 text-sm leading-5 text-stone-600 text-center">
            {t('update.body', { version: info.versionName })}
          </Text>
          {failed ? <Text className="mt-3 text-sm text-red-600 text-center">{t('update.failed')}</Text> : null}
          <View className="mt-5">
            <Button title={busy ? t('update.downloading') : t('update.install')} loading={busy} onPress={() => void install()} />
            {failed ? (
              <Button title={t('update.openLink')} variant="secondary" className="mt-2" onPress={() => void openDownloadLink(info)} />
            ) : null}
            <Button title={t('update.later')} variant="ghost" className="mt-2" disabled={busy} onPress={onClose} />
          </View>
        </View>
      </View>
    </Modal>
  );
}
