import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import Layout from './components/Layout/Layout';
import Login from './components/Auth/Login';
import Dashboard from './components/Dashboard/Dashboard';
import BuildingList from './components/Buildings/BuildingList';
import GuardianList from './components/Guardians/GuardianList';
import ApartmentList from './components/Apartments/ApartmentList';
import OwnerList from './components/Owners/OwnerList';
import ChargeList from './components/Charges/ChargeList';
import OwnerPaymentList from './components/Payments/OwnerPaymentList';
import ChargePaymentList from './components/Payments/ChargePaymentList';
import StaffList from './components/Staff/StaffList';
import Reports from './components/Reports/Reports';
import Notification from './components/Notification/Notification';
import styles from './App.module.css';

function App() {
  return (
    <NotificationProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className={styles.app}>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={<Layout />}>
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="buildings" element={<BuildingList />} />
                <Route path="guardians" element={<GuardianList />} />
                <Route path="apartments" element={<ApartmentList />} />
                <Route path="owners" element={<OwnerList />} />
                <Route path="charges" element={<ChargeList />} />
                <Route path="payments/owners" element={<OwnerPaymentList />} />
                <Route path="payments/charges" element={<ChargePaymentList />} />
                <Route path="staff" element={<StaffList />} />
                <Route path="reports" element={<Reports />} />
              </Route>
            </Routes>
            <Notification />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </NotificationProvider>
  );
}

export default App;
