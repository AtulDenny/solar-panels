import React, { createContext, useContext, useReducer, useCallback } from 'react';

const AnnotationsContext = createContext();

// Action types
const ActionTypes = {
  ADD_ANNOTATION: 'ADD_ANNOTATION',
  UPDATE_ANNOTATION: 'UPDATE_ANNOTATION',
  REMOVE_ANNOTATION: 'REMOVE_ANNOTATION',
  SET_ANNOTATIONS: 'SET_ANNOTATIONS',
  UNDO: 'UNDO',
  REDO: 'REDO',
  RESET: 'RESET',
};

// Initial state
const initialState = {
  past: [],
  present: [],
  future: [],
};

// Reducer with undo/redo
const annotationsReducer = (state, action) => {
  const { past, present, future } = state;

  switch (action.type) {
    case ActionTypes.ADD_ANNOTATION:
      return {
        past: [...past, present],
        present: [...present, action.payload],
        future: [],
      };
    case ActionTypes.UPDATE_ANNOTATION:
      return {
        past: [...past, present],
        present: present.map(annotation =>
          annotation.id === action.payload.id ? action.payload : annotation
        ),
        future: [],
      };
    case ActionTypes.REMOVE_ANNOTATION:
      return {
        past: [...past, present],
        present: present.filter(annotation => annotation.id !== action.payload),
        future: [],
      };
    case ActionTypes.SET_ANNOTATIONS:
      return {
        past: [...past, present],
        present: action.payload,
        future: [],
      };
    case ActionTypes.UNDO: {
      if (past.length === 0) return state;
      const previous = past[past.length - 1];
      const newPast = past.slice(0, past.length - 1);
      return {
        past: newPast,
        present: previous,
        future: [present, ...future],
      };
    }
    case ActionTypes.REDO: {
      if (future.length === 0) return state;
      const next = future[0];
      const newFuture = future.slice(1);
      return {
        past: [...past, present],
        present: next,
        future: newFuture,
      };
    }
    case ActionTypes.RESET:
      return {
        past: [],
        present: action.payload || [],
        future: [],
      };
    default:
      return state;
  }
};

export const AnnotationsProvider = ({ children }) => {
  const [state, dispatch] = useReducer(annotationsReducer, initialState);

  const canUndo = state.past.length > 0;
  const canRedo = state.future.length > 0;

  const addAnnotation = useCallback((annotation) => {
    dispatch({ type: ActionTypes.ADD_ANNOTATION, payload: annotation });
  }, []);

  const updateAnnotation = useCallback((annotation) => {
    dispatch({ type: ActionTypes.UPDATE_ANNOTATION, payload: annotation });
  }, []);

  const removeAnnotation = useCallback((id) => {
    dispatch({ type: ActionTypes.REMOVE_ANNOTATION, payload: id });
  }, []);

  const setAnnotations = useCallback((annotations) => {
    dispatch({ type: ActionTypes.SET_ANNOTATIONS, payload: annotations });
  }, []);

  const undo = useCallback(() => {
    if (canUndo) {
      dispatch({ type: ActionTypes.UNDO });
    }
  }, [canUndo]);

  const redo = useCallback(() => {
    if (canRedo) {
      dispatch({ type: ActionTypes.REDO });
    }
  }, [canRedo]);

  const reset = useCallback((annotations = []) => {
    dispatch({ type: ActionTypes.RESET, payload: annotations });
  }, []);

  return (
    <AnnotationsContext.Provider
      value={{
        annotations: state.present,
        addAnnotation,
        updateAnnotation,
        removeAnnotation,
        setAnnotations,
        undo,
        redo,
        canUndo,
        canRedo,
        reset,
      }}
    >
      {children}
    </AnnotationsContext.Provider>
  );
};

export const useAnnotations = () => {
  const context = useContext(AnnotationsContext);
  if (!context) {
    throw new Error('useAnnotations must be used within an AnnotationsProvider');
  }
  return context;
};
