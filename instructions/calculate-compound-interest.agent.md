- Use `tools/compound_interest.py` when the user asks for compound interest, future value of a lump sum, or total interest earned on a principal.
  + Do not use for recurring contributions, loan amortization, or simple interest.
- Collect four inputs. Ask for any that are missing; do not guess:
  + `principal` — initial amount, non-negative.
  + `rate` — annual rate in percent (`7.34`, not `0.0734`).
  + `compounds_per_year` — positive integer (monthly = `12`, quarterly = `4`, daily = `365`).
  + `years` — total years, may be fractional. Convert months: `8 years 7 months` = `8 + 7/12` = `8.5833333333`.
- Invoke from the workspace root: `python tools/compound_interest.py <principal> <rate> <compounds_per_year> <years>`.
  + Example: `python tools/compound_interest.py 15847 7.34 12 8.5833333333`
  + Pass plain numbers: no `$`, `%`, or thousands separators.
- Output has two lines: `Final amount:` and `Interest earned:`, rounded to 2 decimals.
  + Example output: `Final amount:    29,697.95` and `Interest earned: 13,850.95`.
- On a non-zero exit or argparse error, fix the arguments and rerun. Do not compute the result by hand.
- Present results:
  + Use the script output values verbatim; do not recalculate.
  + State inputs first: principal, rate, compounding frequency, term.
  + Then show `Final amount` and `Interest earned`, with the currency symbol.
  + Keep it short: no explanation of the formula unless the user asks.
  + Mention the formula `A = P(1 + r/n)^(nt)` only on request.
