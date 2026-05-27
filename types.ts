export interface Account {
  id: string;
  label: string;
  secret: string;
  issuer?: string;
}

export interface TOTPState {
  token: string;
  secondsRemaining: number;
  period: number;
}