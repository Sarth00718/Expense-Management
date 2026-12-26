import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Download, AlertCircle } from 'lucide-react';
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
        <Loader size="lg" message="Loading dashboard..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="max-w-md w-full text-center">
          <div className="w-11 h-11 rounded-full bg-error/10 text-error flex items-center justify-center mx-auto mb-3">
            <AlertCircle size={22} />
          </div>
          <h2 className="text-base font-semibold text-text-primary mb-1">Could not load dashboard</h2>
          <p className="text-sm text-text-secondary mb-5">{error}</p>
          <Button onClick={fetchDashboardData}>Try Again</Button>
        </Card>
      </div>
    );
  }

  const summary = dashboardData?.summary || {};
  const topSpenders = dashboardData?.topSpenders || [];
  const baseCurrency = company?.baseCurrency || 'INR';
  const totalReviewed = (summary.approvedCount || 0) + (summary.rejectedCount || 0);
  const approvalRate = totalReviewed > 0 ? ((summary.approvedCount / totalReviewed) * 100).toFixed(1) : 0;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">
            {detailed ? 'Spending Analysis' : 'Expense Overview'}
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            {user?.role === 'admin' ? 'Company' : user?.role === 'manager' ? 'Team' : 'Personal'} activity · All statuses · {baseCurrency}
          </p>
        </div>
        <Button onClick={() => setIsExportModalOpen(true)}>
          <Download size={16} />
          <span>Export Report</span>
        </Button>
      </div>

      {/* Category Table (detailed view) */}
      {detailed && (
        <Card>
          <h2 className="font-semibold text-base text-text-primary mb-4">Category Totals</h2>
          {categoryData.length ? (
            <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs font-semibold uppercase tracking-wider text-text-secondary border-b border-line">
                    <th className="text-left pb-3">Category</th>
                    <th className="text-right pb-3">Claims</th>
                    <th className="text-right pb-3">Average</th>
                    <th className="text-right pb-3">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {categoryData.map((row) => (
                    <tr key={row.category} className="hover:bg-surface-muted/50 transition-colors">
                      <td className="py-3.5 text-left capitalize font-medium text-text-primary">
                        {row.category.replaceAll('_', ' ')}
                      </td>
                      <td className="py-3.5 text-right text-text-secondary tabular-nums">{row.count}</td>
                      <td className="py-3.5 text-right text-text-secondary tabular-nums">
                        {formatCurrency(row.avgAmount, baseCurrency)}
                      </td>
                      <td className="py-3.5 text-right font-semibold text-text-primary tabular-nums">
                        {formatCurrency(row.totalAmount, baseCurrency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-text-secondary py-4">No expenses to analyze yet.</p>
          )}
        </Card>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <TrendWidget title="Total Expenses" value={summary.totalExpenses || 0} />
        <TrendWidget title="Total Amount" value={formatCurrency(summary.totalAmount || 0, baseCurrency)} />
        <TrendWidget title="Pending Approval" value={summary.pendingCount || 0} />
        <TrendWidget title="Approved" value={summary.approvedCount || 0} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.55fr_1fr] gap-5">
        <Card className="h-80 md:h-[360px]">
          <ExpenseChart data={monthlyData} title="Expense Trends" currency={baseCurrency} />
        </Card>
        <Card className="h-80 md:h-[360px]">
          <CategoryBreakdown data={categoryData} currency={baseCurrency} />
        </Card>
      </div>

      {/* Approval Stats & Insights Row */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.55fr_1fr] gap-5">
        <Card className="h-80 md:h-[360px]">
          {approvalData && <ApprovalStats data={approvalData} currency={baseCurrency} />}
        </Card>
        <div className="space-y-5">
          <UnusualSpendingAlerts data={categoryData} currency={baseCurrency} />
          {(user?.role === 'manager' || user?.role === 'admin') && topSpenders.length > 0 && (
            <TopSpenders data={topSpenders} currency={baseCurrency} />
          )}
        </div>
      </div>

      {/* Manager / Admin Review Metrics */}
      {(user?.role === 'manager' || user?.role === 'admin') && approvalData && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <p className="text-xs font-medium uppercase tracking-wider text-text-secondary">
              Pending Your Approval
            </p>
            <p className="text-3xl font-semibold text-warning mt-2 tabular-nums">
              {approvalData.pendingApprovals}
            </p>
          </Card>
          <Card>
            <p className="text-xs font-medium uppercase tracking-wider text-text-secondary">
              Approval Rate
            </p>
            <p className="text-3xl font-semibold text-success mt-2 tabular-nums">
              {approvalRate}%
            </p>
          </Card>
          <Card>
            <p className="text-xs font-medium uppercase tracking-wider text-text-secondary">
              Avg. Approval Time
            </p>
            <p className="text-3xl font-semibold text-accent mt-2 tabular-nums">
              {approvalData.approvalTime
                ? `${Math.abs(approvalData.approvalTime.avgApprovalTimeHours).toFixed(1)}h`
                : 'N/A'}
            </p>
          </Card>
        </div>
      )}

      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
      />
    </div>
  );
};

export default Dashboard;
