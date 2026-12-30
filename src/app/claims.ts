export interface Claim {
  id: number;
  member: string;
  status: string;
  amount: number;
}

export interface ClaimPage {
  items: Claim[];
  total: number;
  next: number | null;
}
