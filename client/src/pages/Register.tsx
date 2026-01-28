import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import api from '../services/api';

export default function Register() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [debugInfo, setDebugInfo] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setDebugInfo('');
    setLoading(true);

    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const requestData = { name, email, password };
      
      setDebugInfo(`API 호출 중: ${API_URL}/api/auth/register`);
      console.log('회원가입 요청:', requestData);
      console.log('API URL:', `${API_URL}/api/auth/register`);

      const response = await api.post('/auth/register', requestData);
      
      console.log('회원가입 성공:', response.data);
      setDebugInfo(`✅ 성공: ${JSON.stringify(response.data, null, 2)}`);
      setSuccess(true);
      
      // 성공 메시지 표시 후 로그인 처리
      setTimeout(() => {
        login(response.data.token, response.data.user);
        // 상태 업데이트 후 강제 리로드
        setTimeout(() => {
          window.location.href = '/workspace';
        }, 100);
      }, 1500);
    } catch (err: any) {
      console.error('회원가입 에러:', err);
      console.error('에러 상세:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
        statusText: err.response?.statusText,
        code: err.code,
        request: err.request,
      });

      // 네트워크 에러 체크
      let errorMessage = '회원가입에 실패했습니다.';
      
      if (err.code === 'ECONNREFUSED' || err.code === 'ERR_NETWORK') {
        errorMessage = '서버에 연결할 수 없습니다. 서버가 실행 중인지 확인해주세요.';
      } else if (err.message === 'Network Error') {
        errorMessage = '네트워크 오류가 발생했습니다. 인터넷 연결을 확인해주세요.';
      } else if (err.response) {
        // 서버 응답이 있는 경우
        errorMessage = err.response.data?.message || 
                      err.response.data?.error || 
                      `서버 오류 (${err.response.status}): ${err.response.statusText}`;
      } else if (err.request) {
        // 요청은 보냈지만 응답이 없는 경우
        errorMessage = '서버로부터 응답을 받지 못했습니다. 서버가 실행 중인지 확인해주세요.';
      } else {
        // 기타 에러
        errorMessage = err.message || '알 수 없는 오류가 발생했습니다.';
      }
      
      const debugMessage = `❌ 에러 발생:
에러 타입: ${err.code || err.name || 'Unknown'}
상태 코드: ${err.response?.status || 'N/A'}
에러 메시지: ${errorMessage}
${err.response?.data ? `응답 데이터: ${JSON.stringify(err.response.data, null, 2)}` : ''}
${err.request ? '요청은 전송되었지만 응답을 받지 못했습니다.' : ''}
${err.message ? `상세: ${err.message}` : ''}`;

      // 에러 메시지 강제 표시
      setError(errorMessage);
      setDebugInfo(debugMessage);
      
      // 에러가 제대로 설정되었는지 확인
      console.log('설정된 에러 메시지:', errorMessage);
      console.log('에러 상태:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow">
        <h2 className="text-center text-3xl font-bold">회원가입</h2>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {/* 성공 메시지 */}
          {success && (
            <div className="bg-green-50 border border-green-200 text-green-800 p-4 rounded-md">
              <div className="flex items-center gap-2">
                <span className="text-green-600 font-bold">✓</span>
                <span className="font-medium">회원가입이 완료되었습니다!</span>
              </div>
              <p className="text-sm mt-1">잠시 후 자동으로 이동합니다...</p>
            </div>
          )}

          {/* 에러 메시지 - 항상 표시되도록 개선 */}
          {error && (
            <div className="bg-red-50 border-2 border-red-300 text-red-800 p-4 rounded-md animate-pulse">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-red-600 font-bold text-lg">✕</span>
                <span className="font-semibold text-base">회원가입 실패</span>
              </div>
              <p className="text-sm font-medium">{error}</p>
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setDebugInfo('');
                }}
                className="mt-2 text-xs text-red-600 hover:text-red-800 underline"
              >
                닫기
              </button>
            </div>
          )}

          {/* 디버깅 정보 - 항상 표시 (개발 모드) */}
          {debugInfo && (
            <div className="bg-gray-50 border-2 border-gray-300 text-gray-700 p-3 rounded-md text-xs font-mono overflow-auto max-h-40">
              <div className="font-semibold mb-1 flex items-center justify-between">
                <span>디버그 정보:</span>
                <button
                  type="button"
                  onClick={() => setDebugInfo('')}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
              <pre className="whitespace-pre-wrap text-xs">{debugInfo}</pre>
            </div>
          )}
          
          {/* 로딩 상태 표시 */}
          {loading && (
            <div className="bg-blue-50 border border-blue-200 text-blue-800 p-3 rounded-md text-center">
              <div className="flex items-center justify-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                <span>회원가입 처리 중...</span>
              </div>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium mb-1">이름</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
            />
          </div>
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
              minLength={6}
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
            {loading ? '가입 중...' : '회원가입'}
          </button>
          <div className="text-center">
            <Link to="/login" className="text-sm text-blue-600">
              이미 계정이 있으신가요? 로그인
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

