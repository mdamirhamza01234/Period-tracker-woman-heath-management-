import { Redirect } from 'expo-router';

/** Any unknown link just opens the app's home screen. */
export default function NotFound() {
  return <Redirect href="/" />;
}
