import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import ApprovalQueue from '../components/approvals/ApprovalQueue';
import ApprovalRulesManager from '../components/approvals/ApprovalRulesManager';

const ApprovalsPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('queue');

  const showRulesTab = user?.role === 'admin';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary tracking-tight">Approvals</h1>
        <p className="text-sm text-text-secondary mt-1">
          Review pending expense claims and manage approval rules
        </p>
      </div>

      {showRulesTab && (
        <div className="border-b border-line overflow-x-auto">
          <div className="flex gap-6 min-w-max">
            <button
              onClick={() => setActiveTab('queue')}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'queue'
                  ? 'border-accent text-accent'
                  : 'border-transparent text-text-secondary hover:text-text-primary'
              }`}
            >
              Approval Queue
            </button>
            <button
              onClick={() => setActiveTab('rules')}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'rules'
                  ? 'border-accent text-accent'
                  : 'border-transparent text-text-secondary hover:text-text-primary'
              }`}
            >
              Rules
            </button>
          </div>
        </div>
      )}

      {activeTab === 'queue' && <ApprovalQueue />}
      {activeTab === 'rules' && showRulesTab && <ApprovalRulesManager />}
    </div>
  );
};

export default ApprovalsPage;
