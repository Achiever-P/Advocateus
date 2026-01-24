import React from 'react';
import TagManager from './TagManager';
import ConsentHistory from './ConsentHistory';
import CommunicationLogs from './CommunicationLogs';
import DocumentVault from './DocumentVault';
import TimelineView from './TimelineView';
import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaBuilding,
  FaStickyNote,
  FaIdCard,
  FaMapMarkerAlt,
  FaCheckCircle,
  FaClock,
  FaPauseCircle,
} from 'react-icons/fa';

const ClientDetails = ({
  client,
  onEdit,
  onBack,
  tags,
  setTags,
  availableTags,
  documents,
  setDocuments,
}) => {
  if (!client) return null;

  const handleSaveChanges = async () => {
    try {
      const res = await fetch(
        `${process.env.REACT_APP_API_BASE_URL}/clients/${client._id}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tags, documents }),
        }
      );

      if (!res.ok) throw new Error('Failed to save changes');
      alert('Changes saved successfully.');
    } catch (error) {
      console.error(error);
      alert('Failed to save changes to backend.');
    }
  };

  const statusStyle =
    client.status === 'active'
      ? 'text-green-600 font-semibold'
      : 'text-gray-600';

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-center md:text-left text-gray-800">
          Client Details
        </h2>
        <div className="flex gap-3 mt-4 md:mt-0">
          <button
            onClick={onEdit}
            className="bg-yellow-400 hover:bg-yellow-500 text-white px-5 py-2 rounded-xl shadow transition"
          >
            Edit
          </button>
          <button
            onClick={onBack}
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-5 py-2 rounded-xl shadow transition"
          >
            Back
          </button>
        </div>
      </div>

      {/* Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
        <div className="space-y-2">
          <p>
            <span className="font-medium text-gray-600">Name:</span>{' '}
            {client.name}
          </p>
          <p>
            <span className="font-medium text-gray-600">Email:</span>{' '}
            {client.email}
          </p>
          <p>
            <span className="font-medium text-gray-600">Phone:</span>{' '}
            {client.phone}
          </p>
          <p>
            <span className="font-medium text-gray-600">Status:</span>{' '}
            <span className={statusStyle}>{client.status}</span>
          </p>
          <p>
            <span className="font-medium text-gray-600">Notes:</span>{' '}
            {client.notes}
          </p>
        </div>
        <div className="space-y-2">
          <p>
            <span className="font-medium text-gray-600">Company:</span>{' '}
            {client.company}
          </p>
          <p>
            <span className="font-medium text-gray-600">Type:</span>{' '}
            {client.type}
          </p>
          <p>
            <span className="font-medium text-gray-600">Address:</span>{' '}
            {client.address}
          </p>
          <p>
            <span className="font-medium text-gray-600">PAN/Aadhar:</span>{' '}
            {client.pan_or_aadhar}
          </p>
        </div>
      </div>

      {/* Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left Side */}
        <div className="bg-gray-50 p-6 rounded-2xl shadow-inner">
          <TagManager
            tags={tags}
            availableTags={availableTags}
            onAddTag={(tag) => {
              if (tag && !tags.includes(tag)) setTags([...tags, tag]);
            }}
            onRemoveTag={(tag) => setTags(tags.filter((t) => t !== tag))}
          />
          <div className="mt-6">
            <ConsentHistory consents={client.consents || []} />
          </div>
          <div className="mt-6">
            <CommunicationLogs logs={client.communication_log || []} />
          </div>
        </div>

        {/* Right Side */}
        <div className="bg-gray-50 p-6 rounded-2xl shadow-inner">
          <DocumentVault
            documents={documents}
            setDocuments={setDocuments}
            selectedClient={client}
          />
          <div className="mt-6">
            <TimelineView timeline={client.timeline || []} />
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="mt-10 flex justify-center">
        <button
          onClick={handleSaveChanges}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg transition-all duration-200"
        >
          Save Changes
        </button>
      </div>
    </div>
  );
};

export default ClientDetails;
