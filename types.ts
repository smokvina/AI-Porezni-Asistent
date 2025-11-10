export interface FormData {
  taxBase: string;
  oib: string;
  period: string;
}

export interface CalculationResult {
  taxBase: number;
  vatAmount: number;
  totalCost: number;
}