import Company from '../models/Company.js';
import User from '../models/User.js';
import { convertCurrency } from './currencyService.js';
import { AppError } from '../middleware/errorMiddleware.js';

export function scope(user, id) {
  if (!user.companyId || !/^[a-f0-9]{24}$/i.test(id)) {
    throw new AppError('Invalid expense reference', 400, 'INVALID_REFERENCE');
  }
  return { companyId: user.companyId, _id: id };
}

export async function canRead(user, expense) {
  const same = ref => String(ref?._id || ref) === String(user._id);
  if (user.role === 'admin' || same(expense.employeeId) || same(expense.currentApproverId)) return true;
  return user.role === 'manager' && Boolean(await User.exists({
    _id: expense.employeeId?._id || expense.employeeId, managerId: user._id, companyId: user.companyId
  }));
}

export async function normalizeClaim(user, body, prior = {}) {
  if (body.status !== undefined && !['draft','pending'].includes(body.status)) {
    throw new AppError('Invalid submission status', 400, 'INVALID_STATUS');
  }
  if (body.receiptUrl && body.receiptUrl !== prior.receiptUrl) {
    const prefix = '/api/expenses/receipts/' + user.companyId + '-' + user._id + '-';
    if (typeof body.receiptUrl !== 'string' || !body.receiptUrl.startsWith(prefix) ||
        !/^[a-f0-9-]{36}\.(jpeg|jpg|webp|png|gif|pdf)$/i.test(body.receiptUrl.slice(prefix.length))) {
      throw new AppError('Upload your receipt first', 400, 'INVALID_RECEIPT');
    }
  }
  const amount = Number(body.amount ?? prior.amount);
  const currency = body.currency ?? prior.currency;
  if (!Number.isFinite(amount) || amount <= 0 || typeof currency !== 'string' || !/^[a-z]{3}$/i.test(currency)) {
    throw new AppError('Invalid amount or currency', 400, 'INVALID_AMOUNT');
  }
  const company = await Company.findById(user.companyId);
  if (!company) throw new AppError('Unknown company', 403, 'FORBIDDEN');
  try {
    const result = await convertCurrency(amount, currency, company.baseCurrency);
    body.convertedAmount = result.convertedAmount;
    body.amount = amount;
    body.currency = currency.toUpperCase();
  } catch {
    throw new AppError('Conversion unavailable. Try again later.', 503, 'RATE_UNAVAILABLE');
  }
}

export async function approverFor(user) {
  const active = { companyId: user.companyId, isActive: true };
  if (user.managerId && String(user.managerId) !== String(user._id)) {
    const manager = await User.findOne({ ...active, _id: user.managerId, role: { $in: ['manager', 'admin'] } });
    if (manager) return manager._id;
  }
  const admin = await User.findOne({ ...active, role: 'admin', _id: { $ne: user._id } });
  if (!admin) throw new AppError('Assign another active approver before submitting.', 409, 'NO_APPROVER');
  return admin._id;
}
