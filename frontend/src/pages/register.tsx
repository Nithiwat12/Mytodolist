
import { useState } from 'react'
import axios from 'axios'
import { useNavigate, Link } from 'react-router-dom'
import { api } from '../api'

function Register() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'success' | 'error'>('success')
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    setMessage('')

    // Validate password
    if (password !== confirmPassword) {
      setMessage('Passwords do not match.')
      setMessageType('error')
      return
    }

    if (password.length < 8) {
      setMessage('Password must be at least 8 characters.')
      setMessageType('error')
      return
    }

    try {
      setLoading(true)

      // Connect to deployed backend through Axios instance
      const response = await api.post('/auth/register', {
        username,
        password,
      })

      console.log('Register Success:', response.data)

      setMessage('Registration successful!')
      setMessageType('success')

      navigate('/login')
      window.location.reload();
    } catch (error) {
      console.error('Register Error:', error)

      if (axios.isAxiosError(error)) {
        console.log(
          'Backend Error:',
          JSON.stringify(error.response?.data, null, 2)
        )

        setMessage(
          error.response?.data?.message ||
          error.response?.data?.error ||
          (error.response
            ? 'Registration failed. Please try again.'
            : 'Cannot connect to server. Please check your connection.')
        )
      } else {
        setMessage('An unexpected error occurred.')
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
          Register
        </h1>

        <form onSubmit={handleRegister} className="flex flex-col gap-5">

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
              minLength={8}
            />
          </div>

          <div>
            <label className="block mb-2 font-medium text-gray-700">
              Confirm Password
            </label>

            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm your password"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-cyan-500"
              required
              minLength={8}
            />
          </div>

          {message && (
            <div
              className={`p-3 rounded-lg border ${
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
            {loading ? 'Registering...' : 'Register'}
          </button>

        </form>

        <p className="text-center text-gray-500 mt-6 text-sm">
          You have an account?

          <Link
            to="/login"
            className="text-cyan-700 font-semibold ml-1 hover:underline"
          >
            Sign in
          </Link>
        </p>

      </div>
    </div>
  )
}

export default Register
