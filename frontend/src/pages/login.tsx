
import { useState } from 'react'
import axios from 'axios'
import { useNavigate, Link } from 'react-router-dom'
import { api } from '../api'

function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'success' | 'error'>('success')
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    setMessage('')

    try {
      setLoading(true)

      const response = await api.post('/auth/login', {
        username,
        password,
      })

      const token = response.data.Token

      if (!token) {
        throw new Error('Token not found in server response')
      }

      localStorage.setItem('token', token)
      localStorage.setItem('username', response.data.user.username)

      navigate('/')
      window.location.reload();
      
    } catch (error) {
      console.error('Login Error:', error)

      if (axios.isAxiosError(error)) {
        console.log('Status:', error.response?.status)
        console.log('Response Data:', error.response?.data)

        setMessage(
          error.response?.data?.message ||
          error.response?.data?.error ||
          (error.response
            ? 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ'
            : 'ไม่สามารถเชื่อมต่อ Server ได้ กรุณาตรวจสอบการเชื่อมต่อ')
        )
      } else if (error instanceof Error) {
        setMessage(error.message)
      } else {
        setMessage('เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ')
      }

      setMessageType('error')

    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex justify-center items-center min-h-[80vh]">
      <div className="w-full max-w-md bg-white border rounded-2xl shadow-lg p-8">

        <h1 className="text-3xl font-bold text-center text-cyan-700 mb-2">
          Login
        </h1>

        <form onSubmit={handleLogin} className="flex flex-col gap-5">

          <div>
            <label className="block mb-2 font-medium text-gray-700">
              Username
            </label>

            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-cyan-500"
              required
            />
          </div>

          <div>
            <label className="block mb-2 font-medium text-gray-700">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-cyan-500"
              required
            />
          </div>

          {message && (
            <div
              className={`p-3 mb-4 rounded-lg border ${
                messageType === 'success'
                  ? 'bg-green-100 border-green-400 text-green-700'
                  : 'bg-red-100 border-red-400 text-red-700'
              }`}
            >
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-cyan-700 text-white py-3 rounded-lg font-semibold hover:bg-cyan-800 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

        </form>

        <p className="text-center text-gray-500 mt-6 text-sm">
          Don't have an account?

          <Link
            to="/register"
            className="text-cyan-700 font-semibold ml-1 hover:underline"
          >
            Sign up
          </Link>
        </p>

      </div>
    </div>
  )
}

export default Login
