interface AlertButton {
  text?: string;
  style?: 'default' | 'cancel' | 'destructive';
  onPress?: () => void | Promise<void>;
}

/** Browser version of Alert.alert using window.alert / window.confirm. */
export const Alert = {
  alert(title: string, message?: string, buttons?: AlertButton[]): void {
    const text = message ? `${title}\n\n${message}` : title;
    const list = buttons ?? [];
    if (list.length <= 1) {
      window.alert(text);
      void list[0]?.onPress?.();
      return;
    }
    const cancel = list.find((b) => b.style === 'cancel');
    const action = list.find((b) => b.style !== 'cancel');
    if (window.confirm(text)) void action?.onPress?.();
    else void cancel?.onPress?.();
  },
};
