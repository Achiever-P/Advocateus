import React, { useEffect, useState } from 'react';
import {
  FaDownload,
  FaFileAlt,
  FaFilePdf,
  FaFolderOpen,
  FaSearch,
  FaTrashAlt,
  FaUpload,
} from 'react-icons/fa';
import ClientNavbar from '../../../components/navbars/ClientNavbar';
import { useAuth } from '../../../hooks/client/useAuth';
import documentService from '../../../services/client/documentService';
import '../../../styles/pages/documents.css';

const DocumentsPage = () => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [folders, setFolders] = useState([]);
  const [currentFolder, setCurrentFolder] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [showNewFolderModal, setShowNewFolderModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');

  // Mock data for demonstration
  useEffect(() => {
    // This would be replaced with actual API calls
    const mockFolders = [
      { id: 1, name: 'Case Documents', count: 15 },
      { id: 2, name: 'Contracts', count: 8 },
      { id: 3, name: 'Personal Documents', count: 4 },
      { id: 4, name: 'Court Submissions', count: 12 },
    ];

    const mockDocuments = [
      {
        id: 1,
        name: 'Affidavit.pdf',
        type: 'pdf',
        size: '2.4 MB',
        uploadedDate: '2025-04-15',
        lastModified: '2025-04-15',
        sharedWith: ['John Doe', 'Jane Smith'],
      },
      {
        id: 2,
        name: 'Property Agreement.docx',
        type: 'docx',
        size: '1.8 MB',
        uploadedDate: '2025-04-10',
        lastModified: '2025-04-12',
        sharedWith: [],
      },
      {
        id: 3,
        name: 'Case Summary.pdf',
        type: 'pdf',
        size: '3.5 MB',
        uploadedDate: '2025-04-05',
        lastModified: '2025-04-05',
        sharedWith: ['John Doe'],
      },
      {
        id: 4,
        name: 'Evidence Photos.zip',
        type: 'zip',
        size: '15.2 MB',
        uploadedDate: '2025-04-02',
        lastModified: '2025-04-02',
        sharedWith: [],
      },
      {
        id: 5,
        name: 'Witness Statement.docx',
        type: 'docx',
        size: '0.9 MB',
        uploadedDate: '2025-03-28',
        lastModified: '2025-03-30',
        sharedWith: ['Jane Smith', 'Robert Johnson'],
      },
    ];

    setFolders(mockFolders);
    setDocuments(mockDocuments);
  }, []);

  // Filter documents based on search term
  const filteredDocuments = documents.filter((doc) =>
    doc.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Sort documents based on current sort settings
  const sortedDocuments = [...filteredDocuments].sort((a, b) => {
    if (sortBy === 'name') {
      return sortOrder === 'asc'
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name);
    } else if (sortBy === 'date') {
      return sortOrder === 'asc'
        ? new Date(a.uploadedDate) - new Date(b.uploadedDate)
        : new Date(b.uploadedDate) - new Date(a.uploadedDate);
    } else if (sortBy === 'size') {
      const aSize = parseFloat(a.size.split(' ')[0]);
      const bSize = parseFloat(b.size.split(' ')[0]);
      return sortOrder === 'asc' ? aSize - bSize : bSize - aSize;
    }
    return 0;
  });

  const handleUpload = async (e) => {
    e.preventDefault();
    const fileInput = e.target;
    const file = fileInput.files[0];
    if (!file) return;
    setIsUploading(true);
    setUploadProgress(0);
    try {
      await documentService.uploadDocument(file, {
        title: file.name,
        uploadedBy: 'devUser123',
      });
      // Optionally show a toast here
      // Refresh document list (implement your fetch logic here)
    } catch (err) {
      // Optionally show error toast
    } finally {
      setIsUploading(false);
      setUploadProgress(100);
    }
  };

  const handleDeleteDocument = (id) => {
    // This would be replaced with an actual API call
    setDocuments(documents.filter((doc) => doc.id !== id));
  };

  const handleCreateFolder = () => {
    if (newFolderName.trim()) {
      const newFolder = {
        id: folders.length + 1,
        name: newFolderName.trim(),
        count: 0,
      };
      setFolders([...folders, newFolder]);
      setNewFolderName('');
      setShowNewFolderModal(false);
    }
  };

  const toggleSort = (key) => {
    if (sortBy === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(key);
      setSortOrder('asc');
    }
  };

  return (
    // Removed <ClientNavbar /> to prevent double navbar
    <div className="documents-page">
      <div className="documents-header">
        <h1>Document Management</h1>
        <div className="documents-actions">
          <div className="search-bar">
            <FaSearch />
            <input
              type="text"
              placeholder="Search documents..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            className="btn btn-primary"
            onClick={() => document.getElementById('file-upload').click()}
          >
            <FaUpload /> Upload
            <input
              id="file-upload"
              type="file"
              style={{ display: 'none' }}
              onChange={handleUpload}
            />
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => setShowNewFolderModal(true)}
          >
            <FaFolderOpen /> New Folder
          </button>
        </div>
      </div>

      {isUploading && (
        <div className="upload-progress">
          <div className="progress-bar">
            <div
              className="progress"
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
          <span>{uploadProgress}% Uploaded</span>
        </div>
      )}

      <div className="documents-container">
        <div className="folders-sidebar">
          <h3>Folders</h3>
          <ul className="folders-list">
            <li
              className={currentFolder === null ? 'active' : ''}
              onClick={() => setCurrentFolder(null)}
            >
              <div className="folder-content">
                <FaFolderOpen />
                <span>All Documents</span>
              </div>
              <span className="folder-count">{documents.length}</span>
            </li>
            {folders.map((folder) => (
              <li
                key={folder.id}
                className={currentFolder === folder.id ? 'active' : ''}
                onClick={() => setCurrentFolder(folder.id)}
              >
                <div className="folder-content">
                  <FaFolderOpen />
                  <span>{folder.name}</span>
                </div>
                <span className="folder-count">{folder.count}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="documents-list-container">
          <div className="documents-list-header">
            <div
              className="list-column name-column"
              onClick={() => toggleSort('name')}
            >
              Name {sortBy === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
            </div>
            <div
              className="list-column date-column"
              onClick={() => toggleSort('date')}
            >
              Date Added{' '}
              {sortBy === 'date' && (sortOrder === 'asc' ? '↑' : '↓')}
            </div>
            <div
              className="list-column size-column"
              onClick={() => toggleSort('size')}
            >
              Size {sortBy === 'size' && (sortOrder === 'asc' ? '↑' : '↓')}
            </div>
            <div className="list-column shared-column">Shared With</div>
            <div className="list-column actions-column">Actions</div>
          </div>

          <div className="documents-list">
            {sortedDocuments.length > 0 ? (
              sortedDocuments.map((doc) => (
                <div key={doc.id} className="document-item">
                  <div className="list-column name-column">
                    <div className="document-icon">
                      {doc.type === 'pdf' ? (
                        <FaFilePdf className="pdf-icon" />
                      ) : (
                        <FaFileAlt />
                      )}
                    </div>
                    <div className="document-name">
                      <span>{doc.name}</span>
                      <span className="document-type">
                        {doc.type.toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <div className="list-column date-column">
                    {new Date(doc.uploadedDate).toLocaleDateString()}
                  </div>
                  <div className="list-column size-column">{doc.size}</div>
                  <div className="list-column shared-column">
                    <div className="shared-users">
                      {doc.sharedWith.length > 0 ? (
                        doc.sharedWith.slice(0, 2).map((user, index) => (
                          <span key={index} className="shared-user-badge">
                            {user
                              .split(' ')
                              .map((name) => name[0])
                              .join('')}
                          </span>
                        ))
                      ) : (
                        <span className="not-shared">Not shared</span>
                      )}
                      {doc.sharedWith.length > 2 && (
                        <span className="shared-user-badge more">
                          +{doc.sharedWith.length - 2}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="list-column actions-column">
                    <button className="action-btn download" title="Download">
                      <FaDownload />
                    </button>
                    <button
                      className="action-btn delete"
                      title="Delete"
                      onClick={() => handleDeleteDocument(doc.id)}
                    >
                      <FaTrashAlt />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-documents">
                <FaFileAlt size={48} opacity={0.3} />
                <h3>No documents found</h3>
                <p>Upload documents or refine your search</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {showNewFolderModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Create New Folder</h3>
            <input
              type="text"
              placeholder="Folder name"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              autoFocus
            />
            <div className="modal-actions">
              <button
                className="btn btn-secondary"
                onClick={() => setShowNewFolderModal(false)}
              >
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleCreateFolder}>
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentsPage;
