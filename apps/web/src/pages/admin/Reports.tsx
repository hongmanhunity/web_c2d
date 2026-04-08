import { FC, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '../../components/layout/AdminLayout';

interface Report {
  id: number;
  reporter_id: number;
  target_type: string;
  product_id: number | null;
  shop_id: number | null;
  shop_order_id: number | null;
  report_reason_id: number;
  custom_reason: string | null;
  title: string | null;
  description: string;
  evidence_urls: any;
  severity: string | null;
  status: string | null;
  admin_id: number | null;
  admin_note: string | null;
  resolution: string | null;
  created_at: string | null;
  updated_at: string | null;
  resolved_at: string | null;
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? '/api';
const ADMIN_API_URL = `${API_BASE_URL}/admin`;

export const AdminReportsPage: FC = () => {
  const navigate = useNavigate();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [processingId, setProcessingId] = useState<number | null>(null);

  useEffect(() => {
    // Check admin role
    const userStr = localStorage.getItem('c2c_user');
    if (!userStr) {
      navigate('/login');
      return;
    }

    try {
      const user = JSON.parse(userStr);
      if (user.role !== 'admin') {
        navigate('/');
        return;
      }
    } catch (e) {
      navigate('/login');
      return;
    }

    // Fetch reports from API
    const fetchReports = async () => {
      try {
        const token = localStorage.getItem('c2c_token');
        const res = await fetch(`${ADMIN_API_URL}/reports`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setReports(data);
        }
      } catch (err) {
        console.error('Reports fetch error', err);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, [navigate]);

  const getSeverityColor = (severity: string | null) => {
    switch (severity) {
      case 'high':
        return 'bg-red-100 text-red-700';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700';
      case 'low':
        return 'bg-blue-100 text-blue-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case 'pending':
        return 'bg-orange-100 text-orange-700';
      case 'under_review':
        return 'bg-blue-100 text-blue-700';
      case 'resolved':
        return 'bg-green-100 text-green-700';
      case 'closed':
        return 'bg-gray-100 text-gray-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const handleResolveReport = async (reportId: number) => {
    setProcessingId(reportId);
    try {
      const token = localStorage.getItem('c2c_token');
      const user = JSON.parse(localStorage.getItem('c2c_user') || '{}');
      
      const res = await fetch(`${ADMIN_API_URL}/reports/${reportId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status: 'resolved',
          admin_id: user.id,
          admin_note: 'Đã xử lý'
        })
      });

      if (res.ok) {
        const updated = await res.json();
        setReports(reports.map(r => r.id === reportId ? updated : r));
      }
    } catch (err) {
      console.error('Update error', err);
    } finally {
      setProcessingId(null);
    }
  };

  const filteredReports = reports.filter(report => {
    const statusMatch = filterStatus === 'all' || report.status === filterStatus;
    const severityMatch = filterSeverity === 'all' || report.severity === filterSeverity;
    return statusMatch && severityMatch;
  });

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-64">
          <div className="animate-spin">
            <span className="material-symbols-outlined text-4xl text-red-600">hourglass_empty</span>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout pageTitle="Admin Panel">
      {/* Header Section */}
      <header className="mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0f1d25] tracking-tight font-['Plus_Jakarta_Sans']">
            Báo cáo & Khiếu nại
          </h1>
          <p className="text-[#404751] mt-1 font-medium">Quản lý các báo cáo từ người dùng ({filteredReports.length} báo cáo)</p>
        </div>
      </header>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-100 mb-6">
        <div className="flex gap-6">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Trạng thái</label>
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
            >
              <option value="all">Tất cả</option>
              <option value="pending">Chờ xử lý</option>
              <option value="under_review">Đang kiểm tra</option>
              <option value="resolved">Đã giải quyết</option>
              <option value="closed">Đã đóng</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Mức độ nghiêm trọng</label>
            <select 
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
            >
              <option value="all">Tất cả</option>
              <option value="high">Cao</option>
              <option value="medium">Vừa</option>
              <option value="low">Thấp</option>
            </select>
          </div>
          <div className="flex-1"></div>
          <div className="flex items-end">
            <span className="text-sm text-slate-600">
              Tổng: <span className="font-bold text-slate-900">{filteredReports.length}</span> báo cáo
            </span>
          </div>
        </div>
      </div>

      {/* Reports List */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden">
        {filteredReports.length === 0 ? (
          <div className="py-12 text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
                <span className="material-symbols-outlined text-4xl text-green-600">check_circle</span>
              </div>
            </div>
            <p className="text-slate-600 font-medium">Không có báo cáo nào</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredReports.map((report) => (
              <div key={report.id} className="p-6 hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-b-0">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-bold text-slate-900">{report.title || 'Báo cáo không có tiêu đề'}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getSeverityColor(report.severity)}`}>
                        {report.severity === 'high' ? 'Cao' : report.severity === 'medium' ? 'Vừa' : 'Thấp'}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(report.status)}`}>
                        {report.status === 'pending' ? 'Chờ xử lý' : report.status === 'under_review' ? 'Đang kiểm tra' : report.status === 'resolved' ? 'Đã giải quyết' : 'Đã đóng'}
                      </span>
                    </div>
                    <p className="text-slate-600 text-sm mb-3">{report.description}</p>
                  </div>
                  <div className="text-right text-xs text-slate-500">
                    <p>Báo cáo #{report.id}</p>
                    <p>{report.created_at ? new Date(report.created_at).toLocaleDateString('vi-VN') : 'N/A'}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-3 p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Loại đối tượng</p>
                    <p className="text-sm font-semibold text-slate-900">{report.target_type}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1">ID người báo cáo</p>
                    <p className="text-sm font-semibold text-slate-900">{report.reporter_id}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1">ID sản phẩm</p>
                    <p className="text-sm font-semibold text-slate-900">{report.product_id || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1">ID cửa hàng</p>
                    <p className="text-sm font-semibold text-slate-900">{report.shop_id || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Lý do tùy chỉnh</p>
                    <p className="text-sm font-semibold text-slate-900 truncate">{report.custom_reason || '-'}</p>
                  </div>
                </div>

                {report.admin_note && (
                  <div className="mb-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-xs text-blue-600 font-semibold mb-1">Ghi chú của quản trị viên:</p>
                    <p className="text-sm text-blue-900">{report.admin_note}</p>
                  </div>
                )}

                <div className="flex gap-2 justify-between items-center">
                  <div className="text-xs text-slate-500">
                    {report.resolved_at && (
                      <p>Giải quyết vào: {new Date(report.resolved_at).toLocaleDateString('vi-VN')}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {report.status === 'pending' && (
                      <button 
                        onClick={() => handleResolveReport(report.id)}
                        disabled={processingId === report.id}
                        className="px-4 py-1 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                      >
                        {processingId === report.id && (
                          <span className="animate-spin material-symbols-outlined text-sm">hourglass_empty</span>
                        )}
                        {!processingId && <span className="material-symbols-outlined text-sm">check</span>}
                        Giải quyết
                      </button>
                    )}
                    <button className="px-4 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded transition-colors">
                      Chi tiết
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminReportsPage;
