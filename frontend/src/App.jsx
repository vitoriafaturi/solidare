import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Campaigns from './pages/Campaigns';
import CampaignDetail from './pages/CampaignDetail';
import NewCampaign from './pages/NewCampaign';
import Volunteer from './pages/Volunteer';
import VolunteerDetail from './pages/VolunteerDetail';
import NewVaga from './pages/NewVaga';
import Profile from './pages/Profile';
import About from './pages/About';
import Institutions from './pages/Institutions';
import InstitutionDetail from './pages/InstitutionDetail';
import NotFound from './pages/NotFound';
import ProtectedRoute from './components/ProtectedRoute';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/entrar" element={<Auth />} />
      <Route path="/campanhas" element={<Campaigns />} />
      <Route
        path="/campanhas/nova"
        element={
          <ProtectedRoute tipo="ONG">
            <NewCampaign />
          </ProtectedRoute>
        }
      />
      <Route path="/campanhas/:codigo" element={<CampaignDetail />} />
      <Route path="/voluntariado" element={<Volunteer />} />
      <Route path="/voluntariado/:codigo" element={<VolunteerDetail />} />
      <Route
        path="/voluntariado/nova"
        element={
          <ProtectedRoute tipo="ONG">
            <NewVaga />
          </ProtectedRoute>
        }
      />
      <Route path="/instituicoes" element={<Institutions />} />
      <Route path="/instituicoes/:codigo" element={<InstitutionDetail />} />
      <Route path="/sobre" element={<About />} />
      <Route
        path="/painel"
        element={
          <ProtectedRoute tipo="ONG">
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/perfil"
        element={
          <ProtectedRoute tipo="DOADOR">
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
