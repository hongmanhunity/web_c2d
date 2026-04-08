import { FC, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SellerLayout } from '../../components/layout/SellerLayout';

interface WalletTransaction {
  id: number;
  wallet_id: number;
  amount: number;
  transaction_type: string;
  description: string;
  created_at: string;
}

const mockTransactions: WalletTransaction[] = [
  {
    id: 1,
    wallet_id: 1,
    amount: 450000,
    transaction_type: 'credit',
    description: 'Thu tiền từ đơn hàng #1',
    created_at: '2026-04-08T10:00:00Z'
  },
  {
    id: 2,
    wallet_id: 1,
    amount: -50000,
    transaction_type: 'debit',
    description: 'Rút tiền về tài khoản ngân hàng',
    created_at: '2026-04-08T09:00:00Z'
  },
  {
    id: 3,
    wallet_id: 1,
    amount: 299000,
    transaction_type: 'credit',
    description: 'Thu tiền từ đơn hàng #2',
    created_at: '2026-04-07T15:30:00Z'
  },
  {
    id: 4,
    wallet_id: 1,
    amount: -10000,
    transaction_type: 'debit',
    description: 'Phí dịch vụ',
    created_at: '2026-04-07T14:00:00Z'
  },
  {
    id: 5,
    wallet_id: 1,
    amount: 125000,
    transaction_type: 'credit',
    description: 'Thu tiền từ đơn hàng #3',
    created_at: '2026-04-06T08:00:00Z'
  },
];

export const SellerRevenueManagementPage: FC = () => {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState<WalletTransaction[]>(mockTransactions);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);

  useEffect(() => {
    const userStr = localStorage.getItem('c2c_user');
    if (!userStr) {
      navigate('/login');
      return;
    }

    try {
      const user = JSON.parse(userStr);
      if (!user.shop) {
        navigate('/marketplace');
      }
    } catch (e) {
      navigate('/login');
    }
  }, [navigate]);

  const currentBalance = 1250000 + transactions.reduce((sum, t) => sum + t.amount, 0);
  const totalIncome = transactions.filter(t => t.transaction_type === 'credit').reduce((sum, t) => sum + t.amount, 0);
  const totalWithdrawn = Math.abs(transactions.filter(t => t.transaction_type === 'debit' && t.description.includes('Rút tiền')).reduce((sum, t) => sum + t.amount, 0));

  const handleWithdraw = async () => {
    const amount = parseFloat(withdrawAmount);
    if (!amount || amount <= 0 || amount > currentBalance) {
      alert('Số tiền không hợp lệ');
      return;
    }

    setWithdrawing(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const newTransaction: WalletTransaction = {
        id: Math.max(...transactions.map(t => t.id)) + 1,
        wallet_id: 1,
        amount: -amount,
        transaction_type: 'debit',
        description: 'Rút tiền để tài khoản ngân hàng',
        created_at: new Date().toISOString()
      };

      setTransactions([newTransaction, ...transactions]);
      setWithdrawAmount('');
      setShowWithdrawModal(false);
      alert('Rút tiền thành công!');
    } catch (err) {
      alert('Lỗi khi rút tiền');
    } finally {
      setWithdrawing(false);
    }
  };

  return (
    <SellerLayout pageTitle="Doanh thu & Ví">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Doanh thu & Ví tiền</h1>
        <p className="text-slate-600">Quản lý số dư và lịch sử giao dịch</p>
      </header>

      {/* Balance Cards */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-lg p-6 text-white shadow-lg">
          <p className="text-green-100 text-sm font-medium">Số dư hiện tại</p>
          <h2 className="text-4xl font-bold mt-2">{currentBalance.toLocaleString('vi-VN')}₫</h2>
          <p className="text-green-100 text-xs mt-2">Có thể rút được ngay</p>
        </div>

        <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg p-6 text-white shadow-lg">
          <p className="text-blue-100 text-sm font-medium">Tổng doanh thu</p>
          <h2 className="text-4xl font-bold mt-2">{totalIncome.toLocaleString('vi-VN')}₫</h2>
          <p className="text-blue-100 text-xs mt-2">Tính từ lúc mở shop</p>
        </div>

        <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg p-6 text-white shadow-lg">
          <p className="text-purple-100 text-sm font-medium">Đã rút</p>
          <h2 className="text-4xl font-bold mt-2">{totalWithdrawn.toLocaleString('vi-VN')}₫</h2>
          <p className="text-purple-100 text-xs mt-2">Tổng tiền đã rút</p>
        </div>
      </div>

      {/* Withdraw Button */}
      <div className="mb-8">
        <button
          onClick={() => setShowWithdrawModal(true)}
          disabled={currentBalance < 10000}
          className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <span className="material-symbols-outlined">savings</span>
          Rút tiền
        </button>
        {currentBalance < 10000 && (
          <p className="text-xs text-slate-600 mt-2">Tối thiểu 10.000₫ để rút. Số dư hiện tại không đủ.</p>
        )}
      </div>

      {/* Transactions */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="font-bold text-slate-900">Lịch sử giao dịch</h3>
        </div>

        <div className="divide-y divide-slate-200">
          {transactions.map((transaction) => (
            <div key={transaction.id} className="px-6 py-4 hover:bg-slate-50 transition-colors flex items-center justify-between">
              <div className="flex items-center gap-4 flex-1">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  transaction.transaction_type === 'credit' 
                    ? 'bg-green-100' 
                    : 'bg-red-100'
                }`}>
                  <span className={`material-symbols-outlined ${
                    transaction.transaction_type === 'credit'
                      ? 'text-green-600'
                      : 'text-red-600'
                  }`}>
                    {transaction.transaction_type === 'credit' ? 'arrow_downward' : 'arrow_upward'}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-slate-900">{transaction.description}</p>
                  <p className="text-xs text-slate-500">
                    {new Date(transaction.created_at).toLocaleString('vi-VN')}
                  </p>
                </div>
              </div>
              <p className={`text-lg font-bold ${
                transaction.transaction_type === 'credit'
                  ? 'text-green-600'
                  : 'text-red-600'
              }`}>
                {transaction.transaction_type === 'credit' ? '+' : ''}{transaction.amount.toLocaleString('vi-VN')}₫
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Withdraw Modal */}
      {showWithdrawModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Rút tiền</h2>

            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-600">Số dư có thể rút</p>
              <p className="text-2xl font-bold text-blue-900">{currentBalance.toLocaleString('vi-VN')}₫</p>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-semibold text-slate-900 mb-2">Số tiền rút</label>
              <div className="relative">
                <input
                  type="number"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  placeholder="Nhập số tiền"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600">₫</span>
              </div>
              <p className="text-xs text-slate-600 mt-2">Tối thiểu: 10.000₫</p>
            </div>

            <div className="mb-6 p-4 bg-slate-50 rounded-lg">
              <p className="text-sm text-slate-600 mb-2">Các bước rút tiền:</p>
              <ol className="text-xs text-slate-700 space-y-1">
                <li>1. Xác nhận số tiền rút</li>
                <li>2. Chọn phương thức rút</li>
                <li>3. Kiểm tra tài khoản ngân hàng</li>
                <li>4. Hoàn tất trong 1-2 ngày</li>
              </ol>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowWithdrawModal(false)}
                className="flex-1 px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-900 rounded-lg font-medium transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={handleWithdraw}
                disabled={withdrawing || !withdrawAmount}
                className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {withdrawing ? 'Đang xử lý...' : 'Rút tiền'}
              </button>
            </div>
          </div>
        </div>
      )}
    </SellerLayout>
  );
};

export default SellerRevenueManagementPage;
