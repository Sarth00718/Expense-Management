import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Download } from 'lucide-react';
import ExpenseChart from './ExpenseChart';
import CategoryBreakdown from './CategoryBreakdown';
import ApprovalStats from './ApprovalStats';
import TrendWidget from './TrendWidget';
import TopSpenders from './TopSpenders';
import UnusualSpendingAlerts from './UnusualSpendingAlerts';
import ExportModal from './ExportModal';
import Card from '../common/Card';
import Loader from '../common/Loader';
import Button from '../common/Button';
import { formatCurrency } from '../../utils/currency';
import {
  getDashboardStats,
  getExpensesByCategory,
  getExpensesByMonth,
  getApprovalStats
} from '../../services/analyticsService';

const Dashboard = ({ detailed = false }) => {
  const { user, company } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [categoryData, setCategoryData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [approvalData, setApprovalData] = useState(null);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [dashboard, category, monthly, approval] = await Promise.all([
        getDashboardStats(),
        getExpensesByCategory(),
        getExpensesByMonth({ months: 6 }),
        getApprovalStats()
      ]);

      setDashboardData(dashboard.data);
      setCategoryData(category.data);
      setMonthlyData(monthly.data);
      setApprovalData(approval.data);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError(err.response?.data?.error?.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader size="lg" />
        <p className="text-text-secondary mt-4">Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="max-w-md w-full mx-4">
          <div className="text-center">
            <div className="text-5xl mb-4">⚠️</div>
            <p className="text-error text-lg mb-4">{error}</p>
            <button
              onClick={fetchDashboardData}
              className="px-6 py-2 bg-accent text-white rounded-lg hover:bg-accent-secondary transition-colors"
            >
              Try Again
            </button>
          </div>
        </Card>
      </div>
    );
  }

  const summary = dashboardData?.summary || {};
  const topSpenders = dashboardData?.topSpenders || [];
  const baseCurrency = company?.baseCurrency || 'INR';

  return (
    <div className="space-y-6">
      {/* Welcome Section with Export Button */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-text-primary mb-2">
            {detailed ? 'Spending analysis' : 'Expense overview'}
          </h1>
          <p className="text-text-secondary">
            {user?.role === 'admin' ? 'Company' : user?.role === 'manager' ? 'Team' : 'Personal'} activity · All statuses · {baseCurrency}
          </p>
        </div>
        <div className="mt-4 md:mt-0">
          <Button
            onClick={() => setIsExportModalOpen(true)}
            className="flex items-center space-x-2"
          >
            <Download size={17}/>
            <span>Export Report</span>
          </Button>
        </div>
      </div>

      {detailed && <Card>
        <h2 className="font-semibold text-lg mb-4">Category totals</h2>
        {categoryData.length ? <div className="overflow-x-auto"><table className="w-full text-sm text-right">
          <thead className="text-text-secondary"><tr><th className="text-left">Category</th><th>Claims</th><th>Average</th><th>Total</th></tr></thead>
          <tbody>{categoryData.map(row => <tr key={row.category} className="border-t border-accent/10">
            <td className="py-4 text-left capitalize">{row.category.replaceAll('_',' ')}</td>
            <td>{row.count}</td><td>{formatCurrency(row.avgAmount,baseCurrency)}</td>
            <td className="font-semibold">{formatCurrency(row.totalAmount,baseCurrency)}</td>
          </tr>)}</tbody>
        </table></div> : <p>No expenses to analyze yet.</p>}
      </Card>}
      {/* Summary Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <TrendWidget
          title="Total Expenses"
          value={summary.totalExpenses || 0}
          icon=""
        />
        <TrendWidget
          title="Total Amount"
          value={formatCurrency(summary.totalAmount || 0, baseCurrency)}
          icon=""
        />
        <TrendWidget
          title="Pending Approval"
          value={summary.pendingCount || 0}
          icon="⏳"
        />
        <TrendWidget
          title="Approved"
          value={summary.approvedCount || 0}
          icon="✓"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.55fr_1fr] gap-6">
        <Card className="h-80 md:h-96">
          <ExpenseChart data={monthlyData} title="Expense Trends" currency={baseCurrency} />
        </Card>
        <Card className="h-80 md:h-96">
          <CategoryBreakdown data={categoryData} currency={baseCurrency} />
        </Card>
      </div>

      {/* Approval Stats and Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.55fr_1fr] gap-6">
        <Card className="h-80 md:h-96">
          {approvalData && <ApprovalStats data={approvalData} currency={baseCurrency} />}
        </Card>
        <div className="space-y-6">
          <UnusualSpendingAlerts data={categoryData} currency={baseCurrency} />
          {(user?.role === 'manager' || user?.role === 'admin') && topSpenders.length > 0 && (
            <TopSpenders data={topSpenders} currency={baseCurrency} />
          )}
        </div>
      </div>

      {/* Additional Stats for Managers/Admins */}
      {(user?.role === 'manager' || user?.role === 'admin') && approvalData && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <p className="text-text-secondary text-sm mb-2">Pending Your Approval</p>
            <p className="text-3xl font-bold text-warning">{approvalData.pendingApprovals}</p>
          </Card>
          <Card>
            <p className="text-text-secondary text-sm mb-2">Approval Rate</p>
            <p className="text-3xl font-bold text-success">
              {summary.approvedCount > 0
                ? ((summary.approvedCount / (summary.approvedCount + summary.rejectedCount)) * 100).toFixed(1)
                : 0}%
            </p>
          </Card>
          <Card>
            <p className="text-text-secondary text-sm mb-2">Avg. Approval Time</p>
            <p className="text-3xl font-bold text-accent">
              {approvalData.approvalTime
                ? `${approvalData.approvalTime.avgApprovalTimeHours.toFixed(1)}h`
                : 'N/A'}
            </p>
          </Card>
        </div>
      )}

      {/* Export Modal */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
      />
    </div>
  );
};

export default Dashboard;
