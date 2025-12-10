import { SHOW_LOADING, HIDE_LOADING, SHOW_TOAST, HIDE_TOAST, SET_THEME } from './types';

// Show loading
export const showLoading = (message = 'Loading...') => ({
  type: SHOW_LOADING,
  payload: message,
});

// Hide loading
export const hideLoading = () => ({
  type: HIDE_LOADING,
});

// Show toast message
export const showToast = (message, type = 'info', duration = 3000) => (dispatch) => {
  const id = Date.now().toString();
  
  dispatch({
    type: SHOW_TOAST,
    payload: {
      id,
      message,
      type,
      duration,
    },
  });
  
  // Auto hide toast after duration
  if (duration > 0) {
    setTimeout(() => {
      dispatch(hideToast(id));
    }, duration);
  }
};

// Hide toast
export const hideToast = (id) => ({
  type: HIDE_TOAST,
  payload: id,
});

// Set theme
export const setTheme = (theme) => ({
  type: SET_THEME,
  payload: theme,
});

// Toggle theme
export const toggleTheme = () => (dispatch, getState) => {
  const { ui } = getState();
  const newTheme = ui.theme === 'light' ? 'dark' : 'light';
  dispatch(setTheme(newTheme));
  
  // You can save the theme preference to AsyncStorage here
  // AsyncStorage.setItem('theme', newTheme);
};
