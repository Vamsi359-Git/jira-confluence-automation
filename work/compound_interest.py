from decimal import Decimal, getcontext

getcontext().prec = 28

principal = Decimal("15847")
annual_rate = Decimal("0.0734")
periods_per_year = 12
total_periods = 8 * 12 + 7  # 8 years 7 months

factor = (1 + annual_rate / periods_per_year) ** total_periods
amount = principal * factor
interest = amount - principal

print(f"Principal:      ${principal:,.2f}")
print(f"Final amount:   ${amount:,.2f}")
print(f"Total interest: ${interest:,.2f}")
