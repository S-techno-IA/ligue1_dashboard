import { Route, Routes } from "react-router";
import AllTeams from "./pages/AllTeams";
import BestScorers from "./pages/BestScorers";

function App() {
  return (
    <>
      <Routes>
        <Route path="/teams" element={<AllTeams />} />
        <Route path="/teams/:id/scorers" element={<BestScorers />} />
      </Routes>
    </>
  );
}

export default App;
