import { useContext } from 'react';
import { AnnotationsContext } from '../context/AnnotationsContext';

export const useAnnotations = () => {
  const context = useContext(AnnotationsContext);
  
  if (context === undefined) {
    throw new Error('useAnnotations must be used within an AnnotationsProvider');
  }
  
  return context;
};

export default useAnnotations;
