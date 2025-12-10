import { Alert } from 'react-native';
import { showToast } from './uiActions';
import api from '../../services/api';

// Action Types
export const LOGIN_SUCCESS = 'LOGIN_SUCCESS';
export const LOGIN_FAIL = 'LOGIN_FAIL';
export const REGISTER_SUCCESS = 'REGISTER_SUCCESS';
export const REGISTER_FAIL = 'REGISTER_FAIL';
export const USER_LOADED = 'USER_LOADED';
export const AUTH_ERROR = 'AUTH_ERROR';
export const LOGOUT = 'LOGOUT';
export const CLEAR_ERRORS = 'CLEAR_ERRORS';
export const LOADING_AUTH = 'LOADING_AUTH';
export const PASSWORD_RESET_SENT = 'PASSWORD_RESET_SENT';
export const PASSWORD_RESET_SUCCESS = 'PASSWORD_RESET_SUCCESS';
export const PASSWORD_RESET_FAIL = 'PASSWORD_RESET_FAIL';

// Load User
export const loadUser = () => async (dispatch) => {
  try {
    dispatch({ type: LOADING_AUTH });
    
    const res = await api.get('/auth/user');
    
    dispatch({
      type: USER_LOADED,
      payload: res.data
    });
    
    return res.data;
  } catch (err) {
    dispatch({
      type: AUTH_ERROR,
      payload: err.response?.data?.message || 'Authentication error'
    });
    throw err;
  }
};

// Register User
export const register = (userData) => async (dispatch) => {
  try {
    dispatch({ type: LOADING_AUTH });
    
    const config = {
      headers: {
        'Content-Type': 'application/json'
      }
    };
    
    const res = await api.post('/auth/register', userData, config);
    
    dispatch({
      type: REGISTER_SUCCESS,
      payload: res.data
    });
    
    // Load user after successful registration
    await dispatch(loadUser());
    
    return true;
  } catch (err) {
    const error = err.response?.data?.message || 'Registration failed';
    dispatch(showToast(error, 'error'));
    
    dispatch({
      type: REGISTER_FAIL,
      payload: error
    });
    
    throw err;
  }
};

// Login User
export const login = (email, password) => async (dispatch) => {
  try {
    dispatch({ type: LOADING_AUTH });
    
    const config = {
      headers: {
        'Content-Type': 'application/json'
      }
    };
    
    const body = JSON.stringify({ email, password });
    
    const res = await api.post('/auth/login', body, config);
    
    dispatch({
      type: LOGIN_SUCCESS,
      payload: res.data
    });
    
    // Load user after successful login
    await dispatch(loadUser());
    
    return true;
  } catch (err) {
    const error = err.response?.data?.message || 'Login failed';
    dispatch(showToast(error, 'error'));
    
    dispatch({
      type: LOGIN_FAIL,
      payload: error
    });
    
    throw err;
  }
};

// Logout User
export const logout = () => (dispatch) => {
  dispatch({ type: LOGOUT });
};

// Forgot Password
export const forgotPassword = (email) => async (dispatch) => {
  try {
    dispatch({ type: LOADING_AUTH });
    
    const config = {
      headers: {
        'Content-Type': 'application/json'
      }
    };
    
    const body = JSON.stringify({ email });
    
    const res = await api.post('/auth/forgot-password', body, config);
    
    dispatch({
      type: PASSWORD_RESET_SENT,
      payload: res.data.message
    });
    
    dispatch(showToast('Password reset link sent to your email', 'success'));
    
    return true;
  } catch (err) {
    const error = err.response?.data?.message || 'Failed to send reset link';
    dispatch(showToast(error, 'error'));
    
    dispatch({
      type: PASSWORD_RESET_FAIL,
      payload: error
    });
    
    throw err;
  }
};

// Reset Password
export const resetPassword = (data) => async (dispatch) => {
  try {
    dispatch({ type: LOADING_AUTH });
    
    const config = {
      headers: {
        'Content-Type': 'application/json'
      }
    };
    
    const body = JSON.stringify(data);
    
    const res = await api.post('/auth/reset-password', body, config);
    
    dispatch({
      type: PASSWORD_RESET_SUCCESS,
      payload: res.data.message
    });
    
    dispatch(showToast('Password reset successful', 'success'));
    
    return true;
  } catch (err) {
    const error = err.response?.data?.message || 'Failed to reset password';
    dispatch(showToast(error, 'error'));
    
    dispatch({
      type: PASSWORD_RESET_FAIL,
      payload: error
    });
    
    throw err;
  }
};

// Clear Errors
export const clearErrors = () => (dispatch) => {
  dispatch({ type: CLEAR_ERRORS });
};
