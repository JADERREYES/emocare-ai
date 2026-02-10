import React from "react";
import "./LoadingSpinner.css";

const LoadingSpinner = ({ size = 40, color = "#0ea5e9" }) => {
  return (
    <div className="loading-spinner" style={{ width: size, height: size }}>
      <div className="spinner-inner" style={{ borderColor: color }}></div>
      <div className="spinner-orbital"></div>
    </div>
  );
};

export default LoadingSpinner;
