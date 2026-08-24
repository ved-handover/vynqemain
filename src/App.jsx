import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./index.css";

import Home from "./pages/Website/home";
import HomeDemo from "./pages/home";
import Demo from "./pages/demo";
import Samplelms from "./pages/samplelms";
import Bookdemo from "./pages/Website/bookdemo";
import Bookdemov2 from "./pages/Website/bookdemov2";
import Ems from "./pages/ems.jsx";
import Privacy from "./pages/Website/privacy";
import Security from "./pages/Website/security";
import Trust from "./pages/Website/faq";

import Blogs from "./pages/Website/blogs";
import Article1 from "./pages/Website/Article1";
import Article2 from "./pages/Website/Article2";
import Article3 from "./pages/Website/Article3";
import Pdf from "./components/reactpdf";

import ConsentModal from "./pages/Website/cokkiemodal";

import "./pages/trackflow-nudge.js";

import EnterpriseDashboard from "./pages/EnterpriseDashboard.jsx";
import EndclientDashboard from "./pages/EndclientDashboard.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <ConsentModal />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/demohome" element={<HomeDemo />} />
        <Route path="/lms" element={<Samplelms />} />

        <Route path="/demo" element={<Demo />} />
        <Route path="/bookdemo" element={<Bookdemov2 />} />

        <Route path="/acessingdemo" element={<Bookdemo />} />
<Route path="/ems" element={<Ems />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/security" element={<Security />} />
        <Route path="/faq" element={<Trust />} />

        <Route path="/blogs" element={<Blogs />} />
        <Route path="/blogs/cpaas" element={<Article1 />} />
        <Route path="/blogs/churn" element={<Article2 />} />
        <Route path="/blogs/m2m-payments" element={<Article3 />} />
        <Route path="/pdf" element={<Pdf />} />

        <Route path="/EndclientDashboard" element={<EndclientDashboard />} />

        <Route path="/EnterpriseDashboard" element={<EnterpriseDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}
