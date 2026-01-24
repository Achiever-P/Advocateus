import axiosInstance from '../utils/legal/axiosInstance';

export const elibraryApi = {
  // Get all resources (public)
  getResources: (params) => {
    return axiosInstance.get('/elibrary/public-resources', { params });
  },

  // Get user's custom files (public - will return empty if not logged in)
  getCustomFiles: (params) => {
    return axiosInstance.get('/elibrary/public-custom-files', { params });
  },

  // Get user's bookmarks
  getBookmarks: (params) => {
    return axiosInstance.get('/elibrary/bookmarks', { params });
  },

  // Get single resource
  getResourceById: (resourceId) => {
    return axiosInstance.get(`/elibrary/resources/${resourceId}`);
  },

  // Download resource
  downloadResource: (resourceId) => {
    return axiosInstance.get(`/elibrary/resources/${resourceId}/download`);
  },

  // Upload custom file
  uploadCustomFile: (formData) => {
    return axiosInstance.post('/elibrary/upload-public', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Rate resource
  rateResource: (resourceId, ratingData) => {
    return axiosInstance.post(
      `/elibrary/resources/${resourceId}/rate`,
      ratingData
    );
  },

  // Toggle bookmark
  toggleBookmark: (resourceId) => {
    return axiosInstance.post(`/elibrary/resources/${resourceId}/bookmark`);
  },

  // Update resource
  updateResource: (resourceId, updateData) => {
    return axiosInstance.put(`/elibrary/resources/${resourceId}`, updateData);
  },

  // Delete resource
  deleteResource: (resourceId) => {
    return axiosInstance.delete(`/elibrary/resources/${resourceId}`);
  },

  // Delete resource (public - no authentication required)
  deletePublicResource: (resourceId) => {
    return axiosInstance.delete(`/elibrary/delete-public/${resourceId}`);
  },

  // Get real-time recent court updates
  getRecentUpdates: () => {
    return axiosInstance.get('/recent-court-updates');
  },
};
