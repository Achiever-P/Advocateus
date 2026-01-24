import React from 'react';
import { Link } from 'react-router-dom';
import { FaExclamationTriangle, FaArrowLeft } from 'react-icons/fa';
import '../../../styles/pages/notfound.css';

const NotFoundPage = () => {
  return (
    <div className="not-found-container">
      <div className="not-found-content">
        <div className="not-found-icon">
          <FaExclamationTriangle />
        </div>
        <h1>404</h1>
        <h2>Page Not Found</h2>
        <p>
          We're sorry, but the page you were looking for doesn't exist or has
          been moved.
        </p>
        <div className="not-found-actions">
          <Link to="/" className="btn btn-primary">
            <FaArrowLeft className="icon-left" /> Go to Homepage
          </Link>
          <Link to="/contact" className="btn btn-outline">
            Contact Support
          </Link>
        </div>
        <div className="not-found-suggestions">
          <h3>You might be looking for:</h3>
          <ul>
            <li>
              <Link to="/dashboard">Client Dashboard</Link>
            </li>
            <li>
              <Link to="/find-lawyers">Find Lawyers</Link>
            </li>
            <li>
              <Link to="/causelist">Case List</Link>
            </li>
            <li>
              <Link to="/profile">Your Profile</Link>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
