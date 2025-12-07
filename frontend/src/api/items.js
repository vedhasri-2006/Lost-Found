import apiClient from './client';

export const itemsAPI = {
  createItem: async (itemData) => {
    const formData = new FormData();
    Object.keys(itemData).forEach((key) => {
      if (key === 'image' && itemData[key]) {
        formData.append('image', itemData[key]);
      } else if (key !== 'image') {
        formData.append(key, itemData[key]);
      }
    });
    
    const response = await apiClient.post('/api/items', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getItems: async (type = null) => {
    const url = type ? `/api/items?type=${type}` : '/api/items';
    const response = await apiClient.get(url);
    return response.data;
  },

  getMyItems: async () => {
    const response = await apiClient.get('/api/items/my');
    return response.data;
  },
};








