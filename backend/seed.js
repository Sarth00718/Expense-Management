import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';
import Company from './models/Company.js';
import Expense from './models/Expense.js';
import ApprovalRule from './models/ApprovalRule.js';
import Notification from './models/Notification.js';

const ADMIN_EMAIL = (process.env.SEED_ADMIN_EMAIL || 'sarthnarola007@gmail.com').trim().toLowerCase();
const DEFAULT_PASSWORD = process.env.SEED_PASSWORD || 'Demo@12345';

const daysAgo = (days) => {
  const date = new Date();
  date.setHours(10, 0, 0, 0);
  date.setDate(date.getDate() - days);
  return date;
};

async function upsertUser({ email, firstName, lastName, role, companyId, managerId = null }) {
  const normalizedEmail = email.toLowerCase();
  let user = await User.findOne({ email: normalizedEmail });
  if (user) {
    return { user, created: false };
  }

  user = await User.create({
    email: normalizedEmail,
    password: DEFAULT_PASSWORD,
    firstName,
    lastName,
    role,
    companyId,
    managerId,
    isActive: true
  });
  return { user, created: true };
}

async function seed() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not set');
  }

  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  const admin = await User.findOne({ email: ADMIN_EMAIL });
  if (!admin) {
    throw new Error(`Admin user ${ADMIN_EMAIL} not found in database`);
  }

  const company = await Company.findById(admin.companyId);
  if (!company) {
    throw new Error(`Company ${admin.companyId} for ${ADMIN_EMAIL} not found`);
  }

  const baseCurrency = company.baseCurrency || 'INR';
  console.log(`Seeding company "${company.name}" (${baseCurrency}) for admin ${admin.email}`);

  const usersCreated = { count: 0, skipped: 0 };
  const recordUser = ({ user, created }) => {
    if (created) usersCreated.count += 1;
    else usersCreated.skipped += 1;
    return user;
  };

  // Managers reporting to admin
  const priya = recordUser(await upsertUser({
    email: 'priya.manager@exeman.demo',
    firstName: 'Priya',
    lastName: 'Patel',
    role: 'manager',
    companyId: company._id,
    managerId: admin._id
  }));

  const rohan = recordUser(await upsertUser({
    email: 'rohan.manager@exeman.demo',
    firstName: 'Rohan',
    lastName: 'Mehta',
    role: 'manager',
    companyId: company._id,
    managerId: admin._id
  }));

  // Employees reporting to managers
  const aarav = recordUser(await upsertUser({
    email: 'aarav.emp@exeman.demo',
    firstName: 'Aarav',
    lastName: 'Shah',
    role: 'employee',
    companyId: company._id,
    managerId: priya._id
  }));

  const neha = recordUser(await upsertUser({
    email: 'neha.emp@exeman.demo',
    firstName: 'Neha',
    lastName: 'Desai',
    role: 'employee',
    companyId: company._id,
    managerId: priya._id
  }));

  const vikram = recordUser(await upsertUser({
    email: 'vikram.emp@exeman.demo',
    firstName: 'Vikram',
    lastName: 'Joshi',
    role: 'employee',
    companyId: company._id,
    managerId: rohan._id
  }));

  // Approval rule (idempotent by companyId + name)
  let rule = await ApprovalRule.findOne({ companyId: company._id, name: 'Standard Manager & Admin Approval' });
  let ruleCreated = false;
  if (!rule) {
    rule = await ApprovalRule.create({
      companyId: company._id,
      name: 'Standard Manager & Admin Approval',
      type: 'hybrid',
      conditions: {
        percentageThreshold: 60,
        specificApproverId: admin._id,
        approvalSequence: [priya._id, admin._id]
      },
      isActive: true,
      priority: 1
    });
    ruleCreated = true;
  }

  // Expenses spanning recent weeks across all categories and statuses
  const expenseSeeds = [
    {
      employee: aarav,
      amount: 14500,
      category: 'travel',
      description: 'Round-trip flight to Mumbai for client kickoff',
      date: daysAgo(2),
      status: 'pending',
      currentApproverId: admin._id
    },
    {
      employee: neha,
      amount: 2450,
      category: 'food',
      description: 'Client lunch meeting at Powai',
      date: daysAgo(4),
      status: 'pending',
      currentApproverId: priya._id
    },
    {
      employee: vikram,
      amount: 6800,
      category: 'office_supplies',
      description: 'Mechanical keyboard and USB-C hub',
      date: daysAgo(6),
      status: 'pending',
      currentApproverId: admin._id
    },
    {
      employee: aarav,
      amount: 3200,
      category: 'utilities',
      description: 'Monthly fiber broadband reimbursement',
      date: daysAgo(9),
      status: 'approved',
      approver: priya,
      comment: 'Verified against invoice'
    },
    {
      employee: neha,
      amount: 8900,
      category: 'travel',
      description: 'Hotel stay for Pune summit (2 nights)',
      date: daysAgo(14),
      status: 'approved',
      approver: admin,
      comment: 'Approved within travel budget'
    },
    {
      employee: vikram,
      amount: 1850,
      category: 'food',
      description: 'Team dinner after sprint release',
      date: daysAgo(18),
      status: 'approved',
      approver: rohan,
      comment: 'Looks good'
    },
    {
      employee: priya,
      amount: 12400,
      category: 'entertainment',
      description: 'Annual customer appreciation event passes',
      date: daysAgo(23),
      status: 'approved',
      approver: admin,
      comment: 'Approved for Q4 client relations'
    },
    {
      employee: neha,
      amount: 5400,
      category: 'entertainment',
      description: 'Weekend concert tickets (personal)',
      date: daysAgo(27),
      status: 'rejected',
      approver: priya,
      comment: 'Not a business expense'
    },
    {
      employee: vikram,
      amount: 4100,
      category: 'office_supplies',
      description: 'Ergonomic mouse and laptop stand',
      date: daysAgo(35),
      status: 'approved',
      approver: rohan,
      comment: 'Approved'
    },
    {
      employee: rohan,
      amount: 9600,
      category: 'travel',
      description: 'Cab and airport lounge charges for Bengaluru trip',
      date: daysAgo(42),
      status: 'approved',
      approver: admin,
      comment: 'All receipts checked'
    },
    {
      employee: aarav,
      amount: 1200,
      category: 'other',
      description: 'Courier charges for signed contract documents',
      date: daysAgo(48),
      status: 'draft'
    },
    {
      employee: neha,
      amount: 3600,
      category: 'food',
      description: 'Workshop catering snacks and coffee',
      date: daysAgo(55),
      status: 'approved',
      approver: priya,
      comment: 'Approved'
    },
    {
      employee: vikram,
      amount: 7500,
      category: 'utilities',
      description: 'Cloud testing tool monthly subscription',
      date: daysAgo(68),
      status: 'approved',
      approver: admin,
      comment: 'Approved recurring expense'
    },
    {
      employee: aarav,
      amount: 11200,
      category: 'travel',
      description: 'Train and local travel for Ahmedabad site visit',
      date: daysAgo(76),
      status: 'approved',
      approver: priya,
      comment: 'Approved'
    }
  ];

  let expensesCreated = 0;
  let expensesSkipped = 0;
  const seededPending = [];

  for (const item of expenseSeeds) {
    const existing = await Expense.findOne({
      companyId: company._id,
      employeeId: item.employee._id,
      description: item.description,
      amount: item.amount
    });

    if (existing) {
      expensesSkipped += 1;
      if (existing.status === 'pending') seededPending.push(existing);
      continue;
    }

    const approvalHistory = [];
    if ((item.status === 'approved' || item.status === 'rejected') && item.approver) {
      approvalHistory.push({
        approverId: item.approver._id,
        action: item.status,
        comment: item.comment || '',
        timestamp: item.date
      });
    }

    const expense = await Expense.create({
      employeeId: item.employee._id,
      companyId: company._id,
      amount: item.amount,
      currency: baseCurrency,
      convertedAmount: item.amount,
      category: item.category,
      description: item.description,
      date: item.date,
      status: item.status,
      approvalHistory,
      currentApproverId: item.status === 'pending' ? (item.currentApproverId || admin._id) : null
    });

    expensesCreated += 1;
    if (expense.status === 'pending') seededPending.push(expense);
  }

  // Notifications for pending approvals (idempotent)
  let notificationsCreated = 0;
  for (const expense of seededPending) {
    const targetUserId = expense.currentApproverId || admin._id;
    const exists = await Notification.findOne({
      userId: targetUserId,
      expenseId: expense._id,
      type: 'approval_required'
    });
    if (!exists) {
      await Notification.create({
        userId: targetUserId,
        type: 'approval_required',
        expenseId: expense._id,
        message: `New expense awaiting approval: ${expense.description} (${baseCurrency} ${expense.amount})`,
        isRead: false,
        metadata: { amount: expense.amount, currency: baseCurrency, category: expense.category }
      });
      notificationsCreated += 1;
    }
  }

  console.log('Seed complete:');
  console.log(`- Users: ${usersCreated.count} created, ${usersCreated.skipped} skipped`);
  console.log(`- Approval rules: ${ruleCreated ? 1 : 0} created, ${ruleCreated ? 0 : 1} skipped`);
  console.log(`- Expenses: ${expensesCreated} created, ${expensesSkipped} skipped`);
  console.log(`- Notifications: ${notificationsCreated} created`);
  console.log(`- Demo user password: ${DEFAULT_PASSWORD}`);
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
