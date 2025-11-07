// components/layout/AuthLayout.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

const AuthLayout = ({ currentForm, children }) => {
  const navigate = useNavigate();

  return (
    <div className="auth-container">
      <div className="auth-background">
        <div className="auth-content">
          <div className="auth-card">
            <div className="auth-header"></div>

            <div className="form-selector">
              <button
                className={`selector-btn ${
                  currentForm === "login" ? "active" : ""
                }`}
                onClick={() => navigate("/login")}
              ></button>
              <button
                className={`selector-btn ${
                  currentForm === "register" ? "active" : ""
                }`}
                onClick={() => navigate("/register")}
              ></button>
            </div>

            <div className="form-wrapper">
              <div className="min-h-screen bg-gradient-to-br from-purple-50 via-slate-200 to-blue-50">
                {children}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
