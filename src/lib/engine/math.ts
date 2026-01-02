export const FinancialMath = {
  /**
   * Calculates the return using Modified Dietz method.
   * R = (V1 - V0 - F) / (V0 + sum(Wi * Fi))
   */
  modifiedDietz: (
    startValue: number,
    endValue: number,
    flows: { amount: number; dayOffset: number; totalDays: number }[]
  ): number => {
    const netFlow = flows.reduce((acc, f) => acc + f.amount, 0);
    const numerator = endValue - startValue - netFlow;
    
    const weightedFlows = flows.reduce((acc, f) => {
      const weight = (f.totalDays - f.dayOffset) / f.totalDays;
      return acc + (f.amount * weight);
    }, 0);

    const denominator = startValue + weightedFlows;
    
    if (denominator === 0) return 0;
    return numerator / denominator;
  },

  /**
   * Calculates Unit Value (Mutual Fund Style).
   * New Unit Price = Previous Unit Price * (1 + Daily Return)
   * 
   * If there are no flows:
   * UnitPrice_t = (NAV_t / NAV_{t-1}) * UnitPrice_{t-1}
   * 
   * With Flows (happening at END of day t):
   * UnitPrice_t = (PreFlowNAV_t / PostFlowNAV_{t-1}) * UnitPrice_{t-1}
   * 
   * @param prevUnitPrice price of 1 unit yesterday
   * @param prevNav total equity yesterday (after yesterday's flows)
   * @param currentNav current total equity (before today's flows)
   */
  computeNextUnitValue: (
    prevUnitPrice: number,
    prevNav: number,
    currentNav: number
  ): number => {
    if (prevNav === 0) return prevUnitPrice;
    const returnFactor = currentNav / prevNav;
    return prevUnitPrice * returnFactor;
  }
};
