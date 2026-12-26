import React from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { formatCurrency } from '../../utils/currency';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const ApprovalStats = ({ data, currency = 'INR' }) => {
  const statusColors = {
    draft: '#94a3b8',
    pending: '#f59e0b',
    approved: '#10b981',
    rejected: '#ef4444'
  };

  const statusLabels = {
    draft: 'Draft',
    pending: 'Pending',
    approved: 'Approved',
    rejected: 'Rejected'
  };

  const labels = data.statusBreakdown.map((item) => statusLabels[item.status] || item.status);
  const counts = data.statusBreakdown.map((item) => item.count);
  const colors = data.statusBreakdown.map((item) => statusColors[item.status] || '#94a3b8');

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Number of Expenses',
        data: counts,
        backgroundColor: colors,
        borderWidth: 0,
        borderRadius: 6,
        maxBarThickness: 48
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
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
          label: (context) => {
            const item = data.statusBreakdown[context.dataIndex];
            return [
              `Count: ${item.count}`,
              `Amount: ${formatCurrency(item.totalAmount, currency)}`
            ];
          }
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
          stepSize: 1,
          font: { size: 11, family: 'Inter, system-ui, sans-serif' }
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
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-text-primary">Approval Status</h3>
        {data.approvalTime && (
          <span className="text-xs text-text-secondary">
            Avg. {Math.abs(data.approvalTime.avgApprovalTimeHours).toFixed(1)}h review time
          </span>
        )}
      </div>
      <div className="flex-1 min-h-0">
        {data.statusBreakdown.length > 0 ? (
          <Bar data={chartData} options={options} />
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm text-text-secondary">No approval data available</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApprovalStats;
