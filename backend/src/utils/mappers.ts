import { GoldRateHistory, GoldRateSource, Product, Purity, User } from '@prisma/client';

export type PurityLabel = '22K' | '24K' | '18K';
export type GoldRateSourceLabel =
  | 'Market Close'
  | 'IBJA Live Sync'
  | 'Admin Calibration'
  | 'IBJA Official Reset';

const PURITY_TO_ENUM: Record<PurityLabel, Purity> = {
  '22K': Purity.K22,
  '24K': Purity.K24,
  '18K': Purity.K18
};

const ENUM_TO_PURITY: Record<Purity, PurityLabel> = {
  [Purity.K22]: '22K',
  [Purity.K24]: '24K',
  [Purity.K18]: '18K'
};

const SOURCE_TO_ENUM: Record<GoldRateSourceLabel, GoldRateSource> = {
  'Market Close': GoldRateSource.MARKET_CLOSE,
  'IBJA Live Sync': GoldRateSource.IBJA_LIVE_SYNC,
  'Admin Calibration': GoldRateSource.ADMIN_CALIBRATION,
  'IBJA Official Reset': GoldRateSource.IBJA_OFFICIAL_RESET
};

const ENUM_TO_SOURCE: Record<GoldRateSource, GoldRateSourceLabel> = {
  [GoldRateSource.MARKET_CLOSE]: 'Market Close',
  [GoldRateSource.IBJA_LIVE_SYNC]: 'IBJA Live Sync',
  [GoldRateSource.ADMIN_CALIBRATION]: 'Admin Calibration',
  [GoldRateSource.IBJA_OFFICIAL_RESET]: 'IBJA Official Reset'
};

export const toPurityEnum = (label: PurityLabel): Purity => PURITY_TO_ENUM[label];
export const fromPurityEnum = (purity: Purity): PurityLabel => ENUM_TO_PURITY[purity];

export const toRateSourceEnum = (label: GoldRateSourceLabel): GoldRateSource => SOURCE_TO_ENUM[label];
export const fromRateSourceEnum = (source: GoldRateSource): GoldRateSourceLabel => ENUM_TO_SOURCE[source];

export const sanitizeUser = (user: User) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  panNumber: user.panNumber,
  aadhaarNumber: user.aadhaarNumber,
  address: user.address,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt
});

export const serializeProduct = (
  product: Product,
  rates?: { gold22k: number; gold24k: number }
) => {
  const purity = fromPurityEnum(product.purity);
  const base = {
    ...product,
    purity
  };

  if (!rates) return base;

  const ratePerGram =
    purity === '24K'
      ? rates.gold24k
      : purity === '18K'
        ? Math.round(rates.gold24k * 0.75)
        : rates.gold22k;
  const goldValue = Math.round(product.netGoldWeight * ratePerGram);
  const makingCharges = Math.round(goldValue * (product.makingChargePercent / 100));
  const subtotal = goldValue + makingCharges;
  const gst = Math.round(subtotal * 0.03);
  const total = subtotal + gst;

  return {
    ...base,
    priceBreakdown: {
      ratePerGram,
      goldValue,
      makingCharges,
      subtotal,
      gst,
      total
    }
  };
};

export const serializeRateHistory = (entry: GoldRateHistory) => ({
  ...entry,
  source: fromRateSourceEnum(entry.source)
});
