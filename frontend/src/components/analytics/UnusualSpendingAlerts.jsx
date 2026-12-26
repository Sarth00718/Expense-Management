import React from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import Card from '../common/Card';
import { formatCurrency } from '../../utils/currency';

const UnusualSpendingAlerts = ({ data, currency = 'INR' }) => {
  const detectAnomalies = (categoryData) => {
    if (!categoryData || categoryData.length === 0) return [];

    const alerts = [];
    const avgAmount = categoryData.reduce((sum, cat) => sum + cat.totalAmount, 0) / categoryData.length;

    categoryData.forEach((cat) => {
      if (cat.totalAmount > avgAmount * 1.5) {
        alerts.push({
          type: 'high',
          category: cat.category,
          amount: cat.totalAmount,
          message: `${cat.category.replace(/_/g, ' ')} spending is ${((cat.totalAmount / avgAmount - 1) * 100).toFixed(0)}% above average`
        });
      }
    });

    return alerts;
  };

  const alerts = detectAnomalies(data);

  const categoryLabels = {
    travel: 'Travel',
    food: 'Food',
    office_supplies: 'Office Supplies',
    entertainment: 'Entertainment',
    utilities: 'Utilities',
    other: 'Other'
  };

  return (
    <Card>
      <h3 className="text-base font-semibold text-text-primary mb-4">Spending Alerts</h3>
      {alerts.length > 0 ? (
        <div className="space-y-2.5">
          {alerts.map((alert, index) => (
            <div
              key={index}
              className="p-3 bg-warning/10 border border-warning/20 rounded-lg"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle size={16} className="text-warning shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary capitalize">
                    {categoryLabels[alert.category] || alert.category}
                  </p>
                  <p className="text-xs text-text-secondary mt-0.5">{alert.message}</p>
                  <p className="text-xs text-warning font-semibold mt-1 tabular-nums">
                    {formatCurrency(alert.amount, currency)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-6 text-center">
          <div className="w-10 h-10 rounded-full bg-success/10 text-success flex items-center justify-center mb-2">
            <CheckCircle2 size={20} />
          </div>
          <p className="text-sm font-medium text-text-primary">All clear</p>
          <p className="text-xs text-text-secondary mt-0.5">Spending is within normal range</p>
        </div>
      )}
    </Card>
  );
};

export default UnusualSpendingAlerts;
