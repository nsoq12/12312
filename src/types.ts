export interface StakeData {
  bs: string;
  fsTP: string;
  fsIP: string;
  ih: number | null;
  gh: number | null;
}

export interface SurveyState {
  [stake: number]: StakeData;
}

export const STAKES_FWD = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
export const STAKES_RET = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];
export const TP_STAKES = [0, 3, 6, 10];
export const NEG_STAKES = [4, 7];

export const FWD_SETUPS = [
  { bs: 0, fs: [1, 2, 3] },
  { bs: 3, fs: [4, 5, 6] },
  { bs: 6, fs: [7, 8, 9, 10] }
];

export const RET_SETUPS = [
  { bs: 10, fs: [9, 8, 7, 6] },
  { bs: 6, fs: [5, 4, 3] },
  { bs: 3, fs: [2, 1, 0] }
];
