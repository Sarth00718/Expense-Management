import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { formatCurrency } from '../../utils/currency';

ChartJS.register(ArcElement, Tooltip, Legend);

const CategoryBreakdown = ({ data, currency = 'INR' }) => {
  const categoryColors = {
    travel: '#6457e2',
    food: '#4194de',
    office_supplies: '#139e80',
    entertainment: '#FF6B8A',
    utilities: '#FFD93D',
    other: '#e39944'
  };

  const categoryLabels = {
    travel: 'Travel',
    food: 'Food',
    office_supplies: 'Office Supplies',
    entertainment: 'Entertainment',
    utilities: 'Utilities',
    other: 'Other'
  };

  const labels = data.map(item => categoryLabels[item.category] || item.category);
  const amounts = data.map(item => item.totalAmount);
  const colors = data.map(item => categoryColors[item.category] || '#8491a6');

  const chartData = {
    labels,
    datasets: [
      {
        data: amounts,
        backgroundColor: colors,
        borderColor: "transparent",
        borderWidth: 2,
        hoverOffset: 10
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: window.innerWidth < 768 ? 'bottom' : 'bottom',
        labels: {
          color: '#8491a6',
          padding: window.innerWidth < 768 ? 10 : 15,
          font: {
            size: window.innerWidth < 768 ? 10 : 12
          },
          usePointStyle: true,
          pointStyle: 'circle'
        }
      },
      tooltip: {
        backgroundColor: '#1E3A5F',
        titleColor: '#FFFFFF',
        bodyColor: '#8491a6',
        borderColor: '#6457e2',
        borderWidth: 1,
        padding: 12,
        callbacks: {
            label: function(context) {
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
    <div className="h-full">
      <h3 className="text-lg font-semibold text-text-primary mb-3 sm:mb-4">Expenses by Category</h3>
      <div className="h-[calc(100%-2.5rem)] flex items-center justify-center">
        {data.length > 0 ? (
          <Doughnut data={chartData} options={options} />
        ) : (
          <p className="text-text-secondary">No expense data available</p>
        )}
      </div>
    </div>
  );
};

export default CategoryBreakdown;
