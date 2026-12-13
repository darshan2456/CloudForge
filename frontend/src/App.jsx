import {
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import Layout from "./components/layout/Layout";

import Dashboard from "./pages/Dashboard";
import NewDeployment from "./pages/NewDeployment";
import Deployments from "./pages/Deployments";
import Infrastructure from "./pages/Infrastructure";
import Pipelines from "./pages/Pipelines";
import Security from "./pages/Security";
import Settings from "./pages/Settings";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />

        <Route
          path="deployments"
          element={<Deployments />}
        />

        <Route
          path="deployments/new"
          element={<NewDeployment />}
        />

        <Route
          path="infrastructure"
          element={<Infrastructure />}
        />

        <Route
          path="pipelines"
          element={<Pipelines />}
        />

        <Route
          path="security"
          element={<Security />}
        />

        <Route
          path="settings"
          element={<Settings />}
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Route>
    </Routes>
  );
}