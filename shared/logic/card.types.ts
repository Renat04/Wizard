export type CardSuit = "purple" | "blue" | "orange" | "red";

export type SpecialCardKind = "jester" | "wizard";

export type Card =
  | {
      id: string;
      kind: "number";
      suit: CardSuit;
      value: number; // 1 bis 13
    }
  | {
      id: string;
      kind: "special";
      special: SpecialCardKind; // 'jester' = Narr, 'wizard' = Zauberer
    };

export type TrumpSuit = CardSuit | "none" | "all";
