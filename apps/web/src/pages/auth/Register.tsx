import { FC, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AUTH_API_URL } from '../../config/api';

export const RegisterPage: FC = () => {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Mật khẩu phải tối thiểu 6 ký tự');
      return;
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${AUTH_API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          full_name: fullName,
          phone: phone.trim() || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const m = data.message;
        const text = Array.isArray(m) ? m.join(', ') : (m || 'Đăng ký thất bại');
        throw new Error(text);
      }
      navigate('/login');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Không thể đăng ký');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5faff] font-['Inter'] relative overflow-hidden">
      <div className="absolute top-0 right-0 w-2/3 h-full bg-gradient-to-br from-blue-100/40 to-white transform -skew-x-12 translate-x-32 z-0"></div>
      <div className="w-full max-w-[1000px] grid grid-cols-2 bg-white rounded-3xl shadow-2xl relative z-10 overflow-hidden min-h-[650px] border border-blue-50">
        {/* Left Side: Brand Panel */}
        <div className="col-span-1 bg-gradient-to-br from-[#004e7c] to-[#00629d] p-12 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 mix-blend-overlay"></div>

          <div className="relative z-10">
            <h1 className="text-3xl font-extrabold font-['Plus_Jakarta_Sans'] flex items-center gap-2">
              <span className="material-symbols-outlined text-4xl text-blue-200">storefront</span>
              Serene C2C
            </h1>
            <p className="mt-4 text-blue-100/80 font-medium leading-relaxed max-w-sm">
              Tạo tài khoản để mua hàng và đăng ký cửa hàng bán hàng sau khi được admin duyệt.
            </p>
          </div>

          <div className="relative z-10">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/20 px-5 py-3 rounded-xl font-bold text-sm"
            >
              <span className="material-symbols-outlined text-lg">login</span>
              Đã có tài khoản? Đăng nhập
            </button>
          </div>
        </div>

        {/* Right Side: Register Form */}
        <div className="col-span-1 p-12 flex flex-col justify-center">
          <div className="max-w-xs mx-auto w-full">
            <h2 className="text-2xl font-bold font-['Plus_Jakarta_Sans'] text-[#0f1d25] mb-2">
              Tạo tài khoản
            </h2>
            <p className="text-sm text-[#707882] mb-8">
              Điền thông tin để đăng ký.
            </p>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-lg flex items-center gap-3">
                <span className="material-symbols-outlined text-red-500 text-sm">error</span>
                <p className="text-xs text-red-800 font-bold">{error}</p>
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#707882] mb-2">
                  Họ tên
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-[#f5faff] border border-[#dbeaf5] focus:border-[#00629d] focus:ring-4 focus:ring-[#00629d]/10 outline-none rounded-xl py-3 px-4 text-sm font-medium transition-all"
                  placeholder="Nguyễn Văn A"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#707882] mb-2">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#f5faff] border border-[#dbeaf5] focus:border-[#00629d] focus:ring-4 focus:ring-[#00629d]/10 outline-none rounded-xl py-3 px-4 text-sm font-medium transition-all"
                  placeholder="name@example.com"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#707882] mb-2">
                  Số điện thoại (tuỳ chọn)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#f5faff] border border-[#dbeaf5] focus:border-[#00629d] focus:ring-4 focus:ring-[#00629d]/10 outline-none rounded-xl py-3 px-4 text-sm font-medium transition-all"
                  placeholder="0901xxxxxx"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#707882] mb-2">
                  Mật khẩu <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#f5faff] border border-[#dbeaf5] focus:border-[#00629d] focus:ring-4 focus:ring-[#00629d]/10 outline-none rounded-xl py-3 px-4 text-sm font-medium transition-all"
                  placeholder="••••••••"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#707882] mb-2">
                  Xác nhận mật khẩu <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-[#f5faff] border border-[#dbeaf5] focus:border-[#00629d] focus:ring-4 focus:ring-[#00629d]/10 outline-none rounded-xl py-3 px-4 text-sm font-medium transition-all"
                  placeholder="••••••••"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#00629d] hover:bg-[#004e7c] text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:active:scale-100"
                >
                  {loading ? (
                    <span className="material-symbols-outlined animate-spin text-sm">progress_activity</span>
                  ) : (
                    'Đăng ký'
                  )}
                </button>
              </div>
            </form>

            <div className="mt-6 text-center text-sm font-medium text-[#707882]">
              Bằng việc đăng ký, bạn đồng ý với Điều khoản dịch vụ.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

