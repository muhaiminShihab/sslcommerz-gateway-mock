import { EMI_PLANS } from '@/data/emiPlans';
import type { EmiBank, EmiLimits, EmiPlan, EmiQuote } from '@/types';
import { roundMoney } from './format';

export function getPlansForBank(bank: EmiBank, { maxMonths, selectedMonths }: EmiLimits): EmiPlan[] {
  return EMI_PLANS.filter(
    ({ id, months }) =>
      bank.planIds.includes(id) &&
      (maxMonths === null || months <= maxMonths) &&
      (selectedMonths === null || months === selectedMonths),
  );
}

export function quoteEmi(amount: number, plan: EmiPlan): EmiQuote {
  const total = roundMoney(amount * (1 + plan.rate));
  return { months: plan.months, rate: plan.rate, monthly: roundMoney(total / plan.months), total };
}
