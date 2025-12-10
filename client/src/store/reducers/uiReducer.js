import {
  SHOW_LOADING,
  HIDE_LOADING,
  SHOW_TOAST,
  HIDE_TOAST,
  SET_THEME
} from '../actions/types';

const initialState = {
  isLoading: false,
  toast: {
    visible: false,
    message: '',
    type: 'info' // 'success', 'error', 'warning', 'info'
  },
  theme: 'light' // 'light' or 'dark'
};

const uiReducer = (state = initialState, action) => {
  switch (action.type) {
    case SHOW_LOADING:
      return {
        ...state,
        isLoading: true
      };
    
    case HIDE_LOADING:
      return {
        ...state,
        isLoading: false
      };
    
    case SHOW_TOAST:
      return {
        ...state,
        toast: {
          visible: true,
          message: action.payload.message,
          type: action.payload.type || 'info',
          duration: action.payload.duration || 3000
        }
      };
    
    case HIDE_TOAST:
      return {
        ...state,
        toast: {
          ...state.toast,
          visible: false
        }
      };
    
    case SET_THEME:
      return {
        ...state,
        theme: action.payload
      };
    
    default:
      return state;
  }
};

export default uiReducer;
