
import { Link } from 'react-router-dom'
import { useState, useEffect } from "react";

function Navbar() {
  const [username, setUsername] = useState<string | null>(null);

  useEffect(() => {
    setUsername(localStorage.getItem("username"));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    setUsername(null);
    window.location.reload();
  };

  return (
    <nav className="flex items-center justify-between bg-cyan-700 px-12 py-4">
      <h2 className="text-2xl font-bold text-white">
        <Link to="/">TodoList</Link>
      </h2>

      <div className="flex items-center gap-4 text-white">
        {username ? (
          <>
            <span className="font-semibold text-lime-300">
              {username}
            </span>

            <button
              onClick={handleLogout}
              className="rounded-lg px-4 py-2 transition duration-300 hover:bg-cyan-600"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className="rounded-lg px-4 py-2 transition duration-300 hover:bg-cyan-600"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="rounded-lg px-4 py-2 transition duration-300 hover:bg-cyan-600"
            >
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
