/** Browsers can't do fingerprint/face unlock for us, so only the PIN is offered on the web. */
export async function isBiometricAvailable(): Promise<boolean> {
  return false;
}

export async function authenticateWithBiometrics(_promptMessage: string, _cancelLabel: string): Promise<boolean> {
  return false;
}
