import { NETWORK_CHANGED } from '../actions/types';

const initialState = {
  isConnected: true, // Assume connected by default
  isInternetReachable: true,
};

const networkReducer = (state = initialState, action) => {
  switch (action.type) {
    case NETWORK_CHANGED:
      return {
        ...state,
        isConnected: action.payload.isConnected,
        isInternetReachable: action.payload.isInternetReachable,
      };
    default:
      return state;
  }
};

export default networkReducer;
