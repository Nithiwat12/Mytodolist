import { Link } from 'react-router-dom'
import { useState, useEffect } from "react";
import AddTaskModal from "../component/addtask";
function  Navbar() {
const [username, setUsername] = useState<string | null>(null);
const [isModalOpen, setIsModalOpen] = useState(false);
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
    <>
      <nav className="flex items-center justify-between bg-cyan-700 px-12 py-4">

      <h2 className="text-2xl font-bold text-white">
        <Link to="/">TodoList</Link>
      </h2>

      <div className="flex items-center gap-4 text-white">
        {username ? (
          <>
            <Link
              to="/"
               onClick={() => setIsModalOpen(true)}
              className="px-4 py-2 rounded-lg border border-cyan-500
                bg-cyan-600 text-white font-medium
                hover:bg-cyan-500 hover:border-cyan-400
                transition-all duration-300"
            >
              + Add Task
            </Link>

            <span className="font-semibold text-lime-300">
              {username}
            </span>

            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-lg hover:bg-cyan-600 transition duration-300"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className="px-4 py-2 rounded-lg hover:bg-cyan-600 transition duration-300"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="px-4 py-2 rounded-lg hover:bg-cyan-600 transition duration-300"
            >
              Register
            </Link>
          </>
        )}
      </div>
    <AddTaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={() => {}}
      />
    </nav>
  
    </>
  )
}

export default Navbar
