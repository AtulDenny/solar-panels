import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { AnnotationsProvider } from '../../context/AnnotationsContext';
import AnnotationsLayer from '../AnnotationsLayer';

describe('AnnotationsLayer', () => {
  const renderAnnotationsLayer = (props = {}) => {
    return render(
      <AnnotationsProvider>
        <AnnotationsLayer 
          width={800} 
          height={1200}
          {...props} 
        />
      </AnnotationsProvider>
    );
  };

  it('renders without crashing', () => {
    const { getByTestId } = renderAnnotationsLayer();
    expect(getByTestId('annotations-layer')).toBeTruthy();
  });

  it('handles touch events for drawing', () => {
    const { getByTestId } = renderAnnotationsLayer();
    const canvas = getByTestId('annotations-layer');
    
    fireEvent(canvas, 'responderGrant', {
      nativeEvent: { locationX: 10, locationY: 10 }
    });
    
    fireEvent(canvas, 'responderMove', {
      nativeEvent: { locationX: 20, locationY: 20 }
    });
    
    fireEvent(canvas, 'responderRelease');
  });
});
