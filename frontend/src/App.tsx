import { BrowserRouter, Route, Routes } from "react-router";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import AllTeams from "./pages/AllTeams";
import BestScorers from "./pages/BestScorers";
import Footer from "./pages/Footer";
import Header from "./pages/Header";

function App() {
  const notify = () => toast("Wow so easy");
  return (
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/" element={<AllTeams />} />
        <Route path="/teams" element={<AllTeams />} />
        <Route path="/teams/:id/scorers" element={<BestScorers />} />
      </Routes>
      <Footer />
      <div>
        <button onClick={notify}>Notify</button>
        <ToastContainer />
      </div>
    </BrowserRouter>
  );
}

export default App;
