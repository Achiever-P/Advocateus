import api from '../../config/api';

const DOCUMENT_API = '/v1/documents';

/**
 * Service for handling document-related operations
 */
const documentService = {
  /**
   * Get all documents for the current user
   * @returns {Promise} Promise with the documents data
   */
  getUserDocuments: async () => {
    return api.get(`${DOCUMENT_API}/user`);
  },

  /**
   * Get documents for a specific case
   * @param {string} caseId - The ID of the case
   * @returns {Promise} Promise with the case documents data
   */
  getCaseDocuments: async (caseId) => {
    return api.get(`${DOCUMENT_API}/case/${caseId}`);
  },

  /**
   * Get document by ID
   * @param {string} documentId - The ID of the document
   * @returns {Promise} Promise with the document data
   */
  getDocumentById: async (documentId) => {
    return api.get(`${DOCUMENT_API}/${documentId}`);
  },

  /**
   * Upload a new document
   * @param {FormData} formData - Form data containing the file and metadata
   * @returns {Promise} Promise with the uploaded document data
   */
  uploadDocument: async (file, extra = {}) => {
    const formData = new FormData();
    formData.append('file', file);
    Object.entries(extra).forEach(([k, v]) => formData.append(k, v));
    return api.post(`${DOCUMENT_API}/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  /**
   * Update document metadata
   * @param {string} documentId - The ID of the document
   * @param {Object} metadata - Updated metadata for the document
   * @returns {Promise} Promise with the updated document data
   */
  updateDocumentMetadata: async (documentId, metadata) => {
    return api.put(`${DOCUMENT_API}/${documentId}`, metadata);
  },

  /**
   * Share document with another user
   * @param {string} documentId - The ID of the document
   * @param {Object} shareData - Data containing user IDs to share with and permissions
   * @returns {Promise} Promise with the share result
   */
  shareDocument: async (documentId, shareData) => {
    return api.post(`${DOCUMENT_API}/${documentId}/share`, shareData);
  },

  /**
   * Delete a document
   * @param {string} documentId - The ID of the document
   * @returns {Promise} Promise with the deletion result
   */
  deleteDocument: async (documentId) => {
    return api.delete(`${DOCUMENT_API}/${documentId}`);
  },

  /**
   * Generate a signed URL for document download
   * @param {string} documentId - The ID of the document
   * @returns {Promise} Promise with the signed URL data
   */
  getDownloadUrl: async (documentId) => {
    return api.get(`${DOCUMENT_API}/${documentId}/view`);
  },

  /**
   * Preview a document
   * @param {string} documentId - The ID of the document
   * @returns {Promise} Promise with the document preview data
   */
  previewDocument: async (documentId) => {
    return api.get(`${DOCUMENT_API}/${documentId}/preview`);
  },

  /**
   * Get document categories for organization
   * @returns {Promise} Promise with the document categories
   */
  getDocumentCategories: async () => {
    return api.get(`${DOCUMENT_API}/categories`);
  },

  /**
   * Check if document requires signature
   * @param {string} documentId - The ID of the document
   * @returns {Promise} Promise with signature requirements data
   */
  checkSignatureRequirements: async (documentId) => {
    return api.get(`${DOCUMENT_API}/${documentId}/signature-requirements`);
  },

  /**
   * Submit a signature for a document
   * @param {string} documentId - The ID of the document
   * @param {Object} signatureData - The signature data
   * @returns {Promise} Promise with the signature result
   */
  signDocument: async (documentId, signatureData) => {
    return api.post(`${DOCUMENT_API}/${documentId}/sign`, signatureData);
  },
};

export default documentService;
