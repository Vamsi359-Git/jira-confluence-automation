import argparse


def compound_interest(principal: float, rate_percent: float, n: int, years: float) -> tuple[float, float]:
    amount = principal * (1 + rate_percent / 100 / n) ** (n * years)
    return amount, amount - principal


def main() -> None:
    parser = argparse.ArgumentParser(description="Calculate compound interest.")
    parser.add_argument("principal", type=float, help="initial amount")
    parser.add_argument("rate", type=float, help="annual rate in percent (e.g. 7.34)")
    parser.add_argument("compounds_per_year", type=int, help="compounding periods per year")
    parser.add_argument("years", type=float, help="total years (may be fractional)")
    args = parser.parse_args()

    if args.principal < 0 or args.rate < 0 or args.years < 0:
        parser.error("principal, rate and years must be non-negative")
    if args.compounds_per_year <= 0:
        parser.error("compounds_per_year must be positive")

    amount, interest = compound_interest(args.principal, args.rate, args.compounds_per_year, args.years)
    print(f"Final amount:    {amount:,.2f}")
    print(f"Interest earned: {interest:,.2f}")


if __name__ == "__main__":
    main()
