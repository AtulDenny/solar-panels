import { 
  GET_INSTALLATIONS, 
  GET_INSTALLATION, 
  ADD_INSTALLATION, 
  UPDATE_INSTALLATION, 
  DELETE_INSTALLATION, 
  INSTALLATION_ERROR, 
  CLEAR_INSTALLATION, 
  CLEAR_INSTALLATIONS,
  SET_LOADING,
  UPLOAD_IMAGE,
  VERIFY_INSTALLATION,
  APPLY_SUBSIDY
} from './types';
import api from '../../services/api';
import { showToast } from './uiActions';

// Set loading
export const setLoading = () => ({ type: SET_LOADING });

// Clear installation
export const clearInstallation = () => ({ type: CLEAR_INSTALLATION });

// Clear all installations
export const clearInstallations = () => ({ type: CLEAR_INSTALLATIONS });

// Get all installations
export const getInstallations = () => async (dispatch) => {
  try {
    dispatch(setLoading());
    
    const res = await api.get('/installations');
    
    dispatch({
      type: GET_INSTALLATIONS,
      payload: res.data
    });
    
    return res.data;
  } catch (err) {
    const error = err.response?.data?.message || 'Failed to fetch installations';
    dispatch(showToast(error, 'error'));
    
    dispatch({
      type: INSTALLATION_ERROR,
      payload: error
    });
    
    throw err;
  }
};

// Get installation by ID
export const getInstallationById = (id) => async (dispatch) => {
  try {
    dispatch(setLoading());
    
    const res = await api.get(`/installations/${id}`);
    
    dispatch({
      type: GET_INSTALLATION,
      payload: res.data
    });
    
    return res.data;
  } catch (err) {
    const error = err.response?.data?.message || 'Failed to fetch installation details';
    dispatch(showToast(error, 'error'));
    
    dispatch({
      type: INSTALLATION_ERROR,
      payload: error
    });
    
    throw err;
  }
};

// Add installation
export const addInstallation = (formData, navigation) => async (dispatch) => {
  try {
    dispatch(setLoading());
    
    const config = {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    };
    
    const res = await api.post('/installations', formData, config);
    
    dispatch({
      type: ADD_INSTALLATION,
      payload: res.data
    });
    
    dispatch(showToast('Installation added successfully', 'success'));
    
    // Navigate to installation details or list
    if (navigation) {
      navigation.navigate('InstallationDetail', { id: res.data._id });
    }
    
    return res.data;
  } catch (err) {
    const error = err.response?.data?.message || 'Failed to add installation';
    dispatch(showToast(error, 'error'));
    
    dispatch({
      type: INSTALLATION_ERROR,
      payload: error
    });
    
    throw err;
  }
};

// Update installation
export const updateInstallation = (id, formData, navigation) => async (dispatch) => {
  try {
    dispatch(setLoading());
    
    const config = {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    };
    
    const res = await api.put(`/installations/${id}`, formData, config);
    
    dispatch({
      type: UPDATE_INSTALLATION,
      payload: res.data
    });
    
    dispatch(showToast('Installation updated successfully', 'success'));
    
    // Navigate back to installation details
    if (navigation) {
      navigation.goBack();
    }
    
    return res.data;
  } catch (err) {
    const error = err.response?.data?.message || 'Failed to update installation';
    dispatch(showToast(error, 'error'));
    
    dispatch({
      type: INSTALLATION_ERROR,
      payload: error
    });
    
    throw err;
  }
};

// Delete installation
export const deleteInstallation = (id, navigation) => async (dispatch) => {
  try {
    if (!window.confirm('Are you sure you want to delete this installation?')) {
      return;
    }
    
    dispatch(setLoading());
    
    await api.delete(`/installations/${id}`);
    
    dispatch({
      type: DELETE_INSTALLATION,
      payload: id
    });
    
    dispatch(showToast('Installation deleted successfully', 'success'));
    
    // Navigate back to installations list
    if (navigation) {
      navigation.navigate('InstallationList');
    }
    
    return true;
  } catch (err) {
    const error = err.response?.data?.message || 'Failed to delete installation';
    dispatch(showToast(error, 'error'));
    
    dispatch({
      type: INSTALLATION_ERROR,
      payload: error
    });
    
    throw err;
  }
};

// Upload installation image
export const uploadImage = (id, imageUri) => async (dispatch) => {
  try {
    const formData = new FormData();
    formData.append('image', {
      uri: imageUri,
      type: 'image/jpeg',
      name: 'installation-image.jpg'
    });
    
    const config = {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    };
    
    const res = await api.post(`/installations/${id}/images`, formData, config);
    
    dispatch({
      type: UPLOAD_IMAGE,
      payload: res.data
    });
    
    dispatch(showToast('Image uploaded successfully', 'success'));
    
    return res.data;
  } catch (err) {
    const error = err.response?.data?.message || 'Failed to upload image';
    dispatch(showToast(error, 'error'));
    
    throw err;
  }
};

// Verify installation
export const verifyInstallation = (id, verificationData) => async (dispatch) => {
  try {
    dispatch(setLoading());
    
    const res = await api.post(`/installations/${id}/verify`, verificationData);
    
    dispatch({
      type: VERIFY_INSTALLATION,
      payload: res.data
    });
    
    dispatch(showToast('Installation verification submitted', 'success'));
    
    return res.data;
  } catch (err) {
    const error = err.response?.data?.message || 'Failed to verify installation';
    dispatch(showToast(error, 'error'));
    
    throw err;
  }
};

// Apply for subsidy
export const applyForSubsidy = (id, subsidyData) => async (dispatch) => {
  try {
    dispatch(setLoading());
    
    const res = await api.post(`/installations/${id}/apply-subsidy`, subsidyData);
    
    dispatch({
      type: APPLY_SUBSIDY,
      payload: res.data
    });
    
    dispatch(showToast('Subsidy application submitted', 'success'));
    
    return res.data;
  } catch (err) {
    const error = err.response?.data?.message || 'Failed to apply for subsidy';
    dispatch(showToast(error, 'error'));
    
    throw err;
  }
};
