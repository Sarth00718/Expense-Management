import React from 'react';
import Card from '../common/Card';
import { formatCurrency } from '../../utils/currency';

const TopSpenders = ({ data, currency = 'INR' }) => {
  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-text-primary">Top Spenders</h3>
        <span className="text-xs text-text-secondary">{data.length} ranked</span>
      </div>
      {data.length > 0 ? (
        <div className="divide-y divide-line">
          {data.map((spender, index) => (
            <div
              key={spender.employeeId}
              className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-7 h-7 rounded-full bg-surface-muted border border-line flex items-center justify-center text-text-secondary font-semibold text-xs shrink-0">
                  {index + 1}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-text-primary truncate">
                    {spender.employeeName}
                  </p>
                  <p className="text-xs text-text-secondary">
                    {spender.expenseCount} {spender.expenseCount === 1 ? 'expense' : 'expenses'}
                  </p>
                </div>
              </div>
              <p className="text-sm font-semibold text-text-primary tabular-nums shrink-0">
                {formatCurrency(spender.totalAmount, currency)}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-text-secondary text-center py-6">No data available</p>
      )}
    </Card>
  );
};

export default TopSpenders;
