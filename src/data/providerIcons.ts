import abbank from '@/assets/providers/abbank.svg';
import amex from '@/assets/providers/amex.svg';
import bankasia from '@/assets/providers/bankasia.svg';
import bkash from '@/assets/providers/bkash.webp';
import brac from '@/assets/providers/brac.svg';
import city from '@/assets/providers/city.svg';
import dbbl from '@/assets/providers/dbbl.svg';
import ebl from '@/assets/providers/ebl.svg';
import ibbl from '@/assets/providers/ibbl.svg';
import mastercard from '@/assets/providers/mastercard.svg';
import mtb from '@/assets/providers/mtb.webp';
import nagad from '@/assets/providers/nagad.webp';
import prime from '@/assets/providers/prime.svg';
import rocket from '@/assets/providers/rocket.webp';
import southeast from '@/assets/providers/southeast.svg';
import unionpay from '@/assets/providers/unionpay.svg';
import upay from '@/assets/providers/upay.webp';
import visa from '@/assets/providers/visa.svg';
import type { CardBrandId } from '@/types';

export const CARD_ICONS: Record<CardBrandId, string> = { visa, mastercard, amex, unionpay };

interface ProviderIcon {
  src: string;
  /** The artwork has its own background, so it fills the tile edge to edge. */
  fullBleed?: boolean;
}

/** Wallet and bank icons, keyed by method ID. Sources are listed in the README. */
export const PROVIDER_ICONS: Record<string, ProviderIcon> = {
  bkash: { src: bkash, fullBleed: true },
  nagad: { src: nagad },
  rocket: { src: rocket, fullBleed: true },
  upay: { src: upay, fullBleed: true },
  city: { src: city },
  brac: { src: brac, fullBleed: true },
  dbbl: { src: dbbl },
  ebl: { src: ebl },
  ibbl: { src: ibbl },
  bankasia: { src: bankasia, fullBleed: true },
  mtb: { src: mtb },
  abbank: { src: abbank },
  prime: { src: prime },
  southeast: { src: southeast },
};
