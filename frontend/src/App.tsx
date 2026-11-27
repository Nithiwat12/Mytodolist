
import './App.css'
import { BrowserRouter, Routes, Route} from "react-router-dom";
import Navbar from './component/navbar'
import Register from './pages/register'
import Login from './pages/login'
import Home from './pages/home'



const AppContent = () => {
  

  return (
    <>
      <Navbar/>


      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register/>} />
        <Route
          path="/login"
          element={<Login/>}
        />
      </Routes>
    </>
  );
}

const App = () => {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App
