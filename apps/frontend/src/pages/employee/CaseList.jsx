// src/pages/AllCasesPage.jsx
import axios from 'axios';
import { useEffect, useState } from 'react';
import { FiBriefcase, FiChevronRight } from 'react-icons/fi';
import { Link } from 'react-router-dom';

export default function AllCasesPage() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const API = process.env.REACT_APP_API_URL;

  useEffect(() => {
    axios
      .get(`${API}/cases`)
      .then((res) => setCases(res.data))
      .catch((err) => setError(err.message || 'Failed to load cases'))
      .finally(() => setLoading(false));
  }, [API]);

  if (loading)
    return <div className="p-6 text-center text-gray-600">Loading cases…</div>;
  if (error)
    return <div className="p-6 text-center text-red-600">Error: {error}</div>;

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">All Cases</h1>
        <Link
          to="/cases/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
        >
          + New Case
        </Link>
      </div>

      {cases.length === 0 ? (
        <p className="text-center text-gray-500">No cases found.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cases.map((c) => (
            <Link
              key={c.caseNumber}
              to={`/cases/${c.caseNumber}`}
              className="block p-4 bg-white rounded-lg shadow hover:shadow-lg transition"
            >
              <div className="flex items-center text-gray-700 mb-2">
                <FiBriefcase className="mr-2 text-xl" />
                <h2 className="text-lg font-semibold">{c.title}</h2>
              </div>
              <p className="text-sm text-gray-500 mb-4">
                Case # <span className="font-medium">{c.caseNumber}</span>
              </p>
              <div className="flex justify-between items-center">
                <span
                  className={`px-2 py-1 text-xs font-semibold uppercase rounded-full
                    ${
                      c.status === 'open'
                        ? 'bg-blue-100 text-blue-800'
                        : c.status === 'In Progress'
                          ? 'bg-yellow-100 text-yellow-800'
                          : c.status === 'closed'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                    }`}
                >
                  {c.status}
                </span>
                <FiChevronRight className="text-gray-400" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
