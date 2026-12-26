import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { formatCurrency } from '../../utils/currency';

ChartJS.register(ArcElement, Tooltip, Legend);

const CategoryBreakdown = ({ data, currency = 'INR' }) => {
  const categoryColors = {
    travel: '#4f46e5',
    food: '#0ea5e9',
    office_supplies: '#10b981',
    entertainment: '#f43f5e',
    utilities: '#f59e0b',
    other: '#8b5cf6'
  };

  const categoryLabels = {
    travel: 'Travel',
    food: 'Food',
    office_supplies: 'Office Supplies',
    entertainment: 'Entertainment',
    utilities: 'Utilities',
    other: 'Other'
  };

  const labels = data.map((item) => categoryLabels[item.category] || item.category);
  const amounts = data.map((item) => item.totalAmount);
  const colors = data.map((item) => categoryColors[item.category] || '#94a3b8');

  const chartData = {
    labels,
    datasets: [
      {
        data: amounts,
        backgroundColor: colors,
        borderWidth: 0,
        hoverOffset: 6
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '66%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#64748b',
          padding: 14,
          boxWidth: 10,
          boxHeight: 10,
          font: { size: 12, family: 'Inter, system-ui, sans-serif' },
          usePointStyle: true,
          pointStyle: 'circle'
        }
      },
      tooltip: {
        backgroundColor: '#0f172a',
        titleColor: '#f8fafc',
        bodyColor: '#cbd5e1',
        borderColor: '#334155',
        borderWidth: 1,
        cornerRadius: 8,
        padding: 10,
        callbacks: {
          label: (context) => {
            const label = context.label || '';
            const value = context.parsed !== undefined ? context.parsed : 0;
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
            return `${label}: ${formatCurrency(value, currency)} (${percentage}%)`;
          }
        }
      }
    }
  };

  return (
    <div className="h-full flex flex-col">
      <h3 className="text-base font-semibold text-text-primary mb-4">Expenses by Category</h3>
      <div className="flex-1 min-h-0 flex items-center justify-center">
        {data.length > 0 ? (
          <Doughnut data={chartData} options={options} />
        ) : (
          <p className="text-sm text-text-secondary">No expense data available</p>
        )}
      </div>
    </div>
  );
};

export default CategoryBreakdown;
