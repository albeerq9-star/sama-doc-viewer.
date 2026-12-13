export type DocContent = {
  countryAr: string;
  countryEn: string;
  orgAr: string;
  orgEn: string;
  officeAr: string;
  officeEn: string;
  calligraphyText: string;
  refNumber: string;
  day: string;
  date: string;
  subjectLabel: string;
  subject: string;
  recipientLabel: string;
  recipientHonorific: string;
  greeting: string;
  intro: string;
  beneficiary: {
    name: string;
    nationality: string;
    idNumber: string;
    bankName: string;
    accountNumber: string;
    amount: string;
  };
  amountWords: string;
  confirmation: string;
  closing: string;
  underTitle: string;
  patronName: string;
  secretaryTitle: string;
  secretaryName: string;
  chairmanTitle: string;
  chairmanName: string;
  footerWebsite: string;
  footerAddress: string;
};

export type FrameStyle = "none" | "thin" | "double";

export type Design = {
  accent: string;
  gold: string;
  paper: string;
  ink: string;
  fontFamily: "naskh" | "amiri" | "cairo" | "tajawal" | "kufi";
  contentScale: number;
  logoScale: number;
  calligraphyScale: number;
  photoScale: number;
  portraitSealScale: number;
  footerStampScale: number;
  frameStyle: FrameStyle;
  showWatermark: boolean;
  showFrame: boolean;
  showPhoto: boolean;
  showPortraitSeal: boolean;
  showFooterStamps: boolean;
  showSignatures: boolean;
  showCalligraphy: boolean;
};

export type AssetKey =
  | "headerLogo"
  | "calligraphy"
  | "photo"
  | "portraitSeal"
  | "footerRoundSeal"
  | "footerSquareStamp"
  | "footerOvalStamp"
  | "signature";

export type Assets = Partial<Record<AssetKey, string>>;

export type EditorTab = "content" | "design" | "assets";

export type SaveState = "saved" | "saving" | "idle";
