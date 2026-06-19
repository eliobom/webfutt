import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Academies from './pages/Academies';
import UserList from './pages/Users';
import Categories from './pages/Categories';
import Coaches from './pages/Coaches';
import Players from './pages/Players';
import Teams from './pages/Teams';
import Matches from './pages/Matches';
import Trainings from './pages/Trainings';
import Posts from './pages/Posts';
import Statistics from './pages/Statistics';
import './pages/shared.css';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="academies" element={<Academies />} />
            <Route path="users" element={<UserList />} />
            <Route path="categories" element={<Categories />} />
            <Route path="coaches" element={<Coaches />} />
            <Route path="players" element={<Players />} />
            <Route path="teams" element={<Teams />} />
            <Route path="matches" element={<Matches />} />
            <Route path="trainings" element={<Trainings />} />
            <Route path="posts" element={<Posts />} />
            <Route path="statistics" element={<Statistics />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
