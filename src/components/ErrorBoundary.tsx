import React from 'react';
import { Text, View } from 'react-native';
import i18n from '../localization';
import { Button } from './Button';

interface State {
  error: Error | null;
}

/** Last line of defence: show a friendly screen instead of a white crash. */
export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error) {
    if (__DEV__) console.error('Unhandled UI error', error);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <FatalError
        message={this.state.error.message}
        onRetry={() => this.setState({ error: null })}
      />
    );
  }
}

export function FatalError({ message, onRetry }: { message?: string; onRetry: () => void }) {
  return (
    <View className="flex-1 items-center justify-center bg-rose-50 px-8">
      <Text className="text-5xl mb-4">🌸</Text>
      <Text className="text-xl font-bold text-stone-800 text-center">{i18n.t('common.error')}</Text>
      <Text className="mt-2 text-center text-base text-stone-500">{i18n.t('common.errorBody')}</Text>
      {__DEV__ && message ? <Text className="mt-3 text-center text-xs text-stone-400">{message}</Text> : null}
      <Button title={i18n.t('common.retry')} onPress={onRetry} className="mt-6 self-stretch" />
    </View>
  );
}
