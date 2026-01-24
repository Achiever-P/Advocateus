import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaGavel, FaUserShield } from 'react-icons/fa';

const roles = [
  {
    key: 'client',
    title: 'Client',
    icon: <FaUser className="text-blue-600 text-4xl mb-2" />,
    description:
      'Access legal services, manage your cases, and communicate with attorneys.',
  },
  {
    key: 'attorney',
    title: 'Attorney',
    icon: <FaGavel className="text-green-600 text-4xl mb-2" />,
    description:
      'Represent clients, manage your cases, and collaborate with law firms.',
  },
  {
    key: 'admin',
    title: 'Lawfirm Admin',
    icon: <FaUserShield className="text-red-600 text-4xl mb-2" />,
    description:
      'Manage your law firm, invite employees, and oversee all operations.',
  },
];

const RoleSelection = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 py-8">
      <h2 className="text-3xl font-bold mb-8">Select Your Role</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-4xl">
        {roles.map((role) => (
          <div
            key={role.key}
            className="bg-white rounded-xl shadow-md p-8 flex flex-col items-center cursor-pointer hover:shadow-xl transition hover:scale-105 border border-gray-100"
            onClick={() => navigate(`/register/${role.key}`)}
          >
            {role.icon}
            <h3 className="text-xl font-semibold mb-2">{role.title}</h3>
            <p className="text-gray-600 text-center">{role.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RoleSelection;
