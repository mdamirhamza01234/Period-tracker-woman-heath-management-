export type ReportError = 'empty' | 'unavailable';

export class ReportFailure extends Error {
  constructor(public code: ReportError) {
    super(code);
  }
}
