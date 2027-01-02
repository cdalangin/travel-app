export const totalCost = (items: { cost?: number | null }[]) =>
  items.reduce((cents, item) => cents + Math.round((item.cost ?? 0) * 100), 0) / 100
