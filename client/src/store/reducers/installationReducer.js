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
} from '../actions/types';

const initialState = {
  installations: [],
  currentInstallation: null,
  loading: false,
  error: null,
  message: null
};

const installationReducer = (state = initialState, action) => {
  switch (action.type) {
    case GET_INSTALLATIONS:
      return {
        ...state,
        installations: action.payload,
        loading: false,
        error: null
      };
    
    case GET_INSTALLATION:
      return {
        ...state,
        currentInstallation: action.payload,
        loading: false,
        error: null
      };
    
    case ADD_INSTALLATION:
      return {
        ...state,
        installations: [action.payload, ...state.installations],
        loading: false,
        message: 'Installation added successfully'
      };
    
    case UPDATE_INSTALLATION:
      return {
        ...state,
        installations: state.installations.map(installation => 
          installation._id === action.payload._id ? action.payload : installation
        ),
        currentInstallation: action.payload,
        loading: false,
        message: 'Installation updated successfully'
      };
    
    case DELETE_INSTALLATION:
      return {
        ...state,
        installations: state.installations.filter(
          installation => installation._id !== action.payload
        ),
        currentInstallation: null,
        loading: false,
        message: 'Installation removed'
      };
    
    case VERIFY_INSTALLATION:
      return {
        ...state,
        currentInstallation: {
          ...state.currentInstallation,
          verification: action.payload.verification
        },
        installations: state.installations.map(installation => 
          installation._id === action.payload._id 
            ? { ...installation, verification: action.payload.verification }
            : installation
        ),
        loading: false,
        message: 'Verification status updated'
      };
    
    case APPLY_SUBSIDY:
      return {
        ...state,
        currentInstallation: {
          ...state.currentInstallation,
          subsidy: action.payload.subsidy
        },
        installations: state.installations.map(installation => 
          installation._id === action.payload._id 
            ? { ...installation, subsidy: action.payload.subsidy }
            : installation
        ),
        loading: false,
        message: 'Subsidy application submitted'
      };
    
    case UPLOAD_IMAGE:
      return {
        ...state,
        currentInstallation: {
          ...state.currentInstallation,
          images: [...(state.currentInstallation?.images || []), action.payload]
        },
        loading: false
      };
    
    case CLEAR_INSTALLATION:
      return {
        ...state,
        currentInstallation: null,
        error: null,
        message: null
      };
    
    case CLEAR_INSTALLATIONS:
      return {
        ...state,
        installations: [],
        currentInstallation: null,
        error: null,
        message: null
      };
    
    case INSTALLATION_ERROR:
      return {
        ...state,
        error: action.payload,
        loading: false,
        message: null
      };
    
    case SET_LOADING:
      return {
        ...state,
        loading: true
      };
    
    default:
      return state;
  }
};

export default installationReducer;
