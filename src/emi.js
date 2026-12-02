// Pure EMI maths + validation (no React), easy to unit test.

export const LIMITS = {
  amount: { min: 1000, max: 100000000 },
  rate: { min: 0, max: 50 }, // % per annum
  months: { min: 1, max: 480 },
};

export function toMonths(tenure, unit) {
  return unit === 'years' ? tenure * 12 : tenure;
}

export function validate({ amount, rate, tenure, unit }) {
  const errors = {};
  const num = (v) => (v === '' || v === null ? NaN : Number(v));
  const a = num(amount);
  const r = num(rate);
  const t = num(tenure);

  if (Number.isNaN(a)) errors.amount = 'Enter a loan amount';
  else if (a < LIMITS.amount.min || a > LIMITS.amount.max)
    errors.amount = `Amount must be between ${LIMITS.amount.min.toLocaleString()} and ${LIMITS.amount.max.toLocaleString()}`;

  if (Number.isNaN(r)) errors.rate = 'Enter an interest rate';
  else if (r < LIMITS.rate.min || r > LIMITS.rate.max)
    errors.rate = `Rate must be between ${LIMITS.rate.min}% and ${LIMITS.rate.max}%`;

  if (Number.isNaN(t)) errors.tenure = 'Enter a tenure';
  else if (!Number.isInteger(t)) errors.tenure = 'Tenure must be a whole number';
  else {
    const m = toMonths(t, unit);
    if (m < LIMITS.months.min || m > LIMITS.months.max)
      errors.tenure = `Tenure must be 1–${LIMITS.months.max} months (${LIMITS.months.max / 12} years)`;
  }
  return errors;
}

// Standard reducing-balance EMI: P·r·(1+r)^n / ((1+r)^n − 1), r = annual%/12/100
export function calculateEmi(principal, annualRate, months) {
  const r = annualRate / 12 / 100;
  const emi =
    r === 0
      ? principal / months
      : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  const totalPayment = emi * months;
  return { emi, totalPayment, totalInterest: totalPayment - principal };
}

// Year-by-year amortization: principal/interest paid per year and closing balance.
export function yearlySchedule(principal, annualRate, months) {
  const r = annualRate / 12 / 100;
  const { emi } = calculateEmi(principal, annualRate, months);
  let balance = principal;
  const rows = [];
  let y = { year: 1, principal: 0, interest: 0 };
  for (let m = 1; m <= months; m++) {
    const interest = balance * r;
    const prin = Math.min(balance, emi - interest);
    balance = Math.max(0, balance - prin);
    y.principal += prin;
    y.interest += interest;
    if (m % 12 === 0 || m === months) {
      rows.push({ ...y, balance });
      y = { year: rows.length + 1, principal: 0, interest: 0 };
    }
  }
  return rows;
}

// Month-by-month amortization.
export function monthlySchedule(principal, annualRate, months) {
  const r = annualRate / 12 / 100;
  const { emi } = calculateEmi(principal, annualRate, months);
  let balance = principal;
  const rows = [];
  for (let m = 1; m <= months; m++) {
    const interest = balance * r;
    const prin = Math.min(balance, emi - interest);
    balance = Math.max(0, balance - prin);
    rows.push({ month: m, emi: prin + interest, principal: prin, interest, balance });
  }
  return rows;
}

// Max principal affordable for a given monthly EMI budget.
export function maxLoanForEmi(emi, annualRate, months) {
  const r = annualRate / 12 / 100;
  return r === 0 ? emi * months : (emi * (Math.pow(1 + r, months) - 1)) / (r * Math.pow(1 + r, months));
}

// Paying `extra` on top of the EMI every month: months to clear and total interest.
export function calculateWithExtra(principal, annualRate, months, extra) {
  const r = annualRate / 12 / 100;
  const { emi } = calculateEmi(principal, annualRate, months);
  let balance = principal, interest = 0, m = 0;
  while (balance > 0.005 && m < months) {
    const i = balance * r;
    balance = Math.max(0, balance - (emi + extra - i));
    interest += i;
    m++;
  }
  return { months: m, totalInterest: interest };
}
