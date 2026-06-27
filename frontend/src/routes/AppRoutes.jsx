import React from 'react'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import UserRegister from '../pages/auth/UserRegister';
import UserLogin from '../pages/auth/UserLogin';
import ChooseRegister from '../pages/auth/ChooseRegister';
import FoodPartnerRegister from '../pages/auth/FoodPartnerRegister';
import FoodPartnerLogin from '../pages/auth/FoodPartnerLogin';
import Home from '../pages/general/Home';
import BottomNav from '../components/BottomNav';
import Saved from '../pages/general/Saved';
import CreateFood from '../pages/food-partner/CreateFood';
import Profile from '../pages/food-partner/Profile';
import ProtectedRoute from '../components/ProtectedRoute';

function AppRoutes() {
  return (
     <Router>
            <Routes>
                <Route path="/register" element={<ChooseRegister />} />
                <Route path="/user/register" element={<UserRegister />} />
                <Route path="/user/login" element={<UserLogin />} />
                <Route path="/food-partner/register" element={<FoodPartnerRegister />} />
                <Route path="/food-partner/login" element={<FoodPartnerLogin />} />
                <Route path="/" element={
                    <ProtectedRoute>
                        <><Home /><BottomNav /></>
                    </ProtectedRoute>
                } />
                <Route path="/saved" element={
                    <ProtectedRoute>
                        <><Saved /><BottomNav /></>
                    </ProtectedRoute>
                } />
                <Route path="/create-food" element={<CreateFood />} />
                <Route path="/food-partner/:id" element={
                    <ProtectedRoute>
                        <Profile />
                    </ProtectedRoute>
                } />
            </Routes>
        </Router>
  )
}

export default AppRoutes
