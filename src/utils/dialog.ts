import { Alert as RNAlert } from 'react-native';

/** Same API as React Native's Alert (which does nothing on the web — see dialog.web.ts). */
export const Alert = { alert: RNAlert.alert.bind(RNAlert) };
