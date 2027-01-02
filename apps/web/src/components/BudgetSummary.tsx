import { totalCost } from "@/lib/budget"
import { formatPrice } from "@/lib/utils"

const BudgetSummary = ({ budget, items }: BudgetSummaryProps) => {
  const spent = totalCost(items)
  const money = (amount: number) => formatPrice(amount, "USD")

  if (budget == null) return <p>Spent {money(spent)}</p>

  const over = spent > budget
  return (
    <p className={over ? "text-destructive" : ""}>
      Spent {money(spent)} of {money(budget)} · {money(Math.abs(budget - spent))} {over ? "over budget" : "left"}
    </p>
  )
}

interface BudgetSummaryProps {
  budget?: number | null;
  items: { cost?: number | null }[];
}

export default BudgetSummary
