import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import api from '../services/api';

export default function Login() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      console.log('[Login] 로그인 시도:', { email });
      const response = await api.post('/auth/login', { email, password });
      console.log('[Login] 로그인 성공:', response.data);
      
      // 상태 업데이트
      login(response.data.token, response.data.user);
      
      // 상태 확인
      const authState = useAuthStore.getState();
      console.log('[Login] 업데이트된 인증 상태:', {
        isAuthenticated: authState.isAuthenticated,
        hasToken: !!authState.token,
        hasUser: !!authState.user,
      });
      
      // 네비게이션 - 상태 업데이트 후 약간의 딜레이를 주고 강제 리로드
      console.log('[Login] /workspace로 이동 시도');
      setTimeout(() => {
        window.location.href = '/workspace';
      }, 100);
    } catch (err: any) {
      console.error('[Login] 로그인 실패:', err);
      console.error('[Login] 에러 상세:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
      });
      setError(err.response?.data?.message || err.message || '로그인에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 테스트 로그인 (더미 사용자로 바로 로그인)
  const handleTestLogin = () => {
    const testUser = {
      id: 'test-user-1',
      email: 'test@example.com',
      name: '테스트 사용자',
    };
    const testToken = 'test-token-' + Date.now();
    login(testToken, testUser);
    navigate('/workspace');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow">
        <h2 className="text-center text-3xl font-bold">로그인</h2>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && <div className="bg-red-50 text-red-700 p-3 rounded">{error}</div>}
          <div>
            <label className="block text-sm font-medium mb-1">이메일</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">비밀번호</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? '로그인 중...' : '로그인'}
          </button>
          
          {/* 테스트 로그인 버튼 */}
          <div className="border-t pt-4">
            <button
              type="button"
              onClick={handleTestLogin}
              className="w-full py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
            >
              테스트 로그인 (UI 확인용)
            </button>
            <p className="text-xs text-gray-500 text-center mt-2">
              백엔드 없이 UI/UX를 확인할 수 있습니다
            </p>
          </div>

          <div className="text-center">
            <Link to="/register" className="text-sm text-blue-600">
              계정이 없으신가요? 회원가입
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

