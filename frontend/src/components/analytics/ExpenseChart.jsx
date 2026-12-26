import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { formatCurrency } from '../../utils/currency';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const ExpenseChart = ({ data, title = 'Monthly Expenses', currency = 'INR' }) => {
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const labels = data.map((item) => `${monthNames[item.month - 1]} ${item.year}`);
  const amounts = data.map((item) => item.totalAmount);

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Total Amount',
        data: amounts,
        borderColor: '#4f46e5',
        backgroundColor: 'rgba(79, 70, 229, 0.08)',
        fill: true,
        tension: 0.35,
        borderWidth: 2,
        pointRadius: 3.5,
        pointHoverRadius: 6,
        pointBackgroundColor: '#4f46e5',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false
    },
    plugins: {
      legend: { display: false },
      title: { display: false },
      tooltip: {
        backgroundColor: '#0f172a',
        titleColor: '#f8fafc',
        bodyColor: '#cbd5e1',
        borderColor: '#334155',
        borderWidth: 1,
        cornerRadius: 8,
        padding: 10,
        displayColors: false,
        callbacks: {
          label: (context) => formatCurrency(context.parsed.y, currency)
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        border: { display: false },
        grid: {
          color: 'rgba(148, 163, 184, 0.16)'
        },
        ticks: {
          color: '#64748b',
          font: { size: 11, family: 'Inter, system-ui, sans-serif' },
          callback: (value) =>
            currency === 'INR'
              ? '₹' + value.toLocaleString('en-IN')
              : '$' + value.toLocaleString('en-US')
        }
      },
      x: {
        border: { display: false },
        grid: { display: false },
        ticks: {
          color: '#64748b',
          font: { size: 11, family: 'Inter, system-ui, sans-serif' }
        }
      }
    }
  };

  return (
    <div className="h-full flex flex-col">
      <h3 className="text-base font-semibold text-text-primary mb-4">{title}</h3>
      <div className="flex-1 min-h-0">
        {data.length > 0 ? (
          <Line data={chartData} options={options} />
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm text-text-secondary">No expense data available</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExpenseChart;
