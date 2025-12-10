import React, { useRef, useState, useEffect } from 'react';
import { View, StyleSheet, PanResponder, Animated, Dimensions } from 'react-native';
import { Path, Svg, Rect, Circle, G, Text as SvgText } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { MaterialIcons } from '@expo/vector-icons';
import { AnnotationTypes } from '../../constants/AnnotationTypes';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const { width, height } = Dimensions.get('window');

const AnnotationsLayer = ({
  width,
  height,
  annotations = [],
  onAddAnnotation,
  selectedTool,
  selectedColor = '#FFEB3B',
  selectedStrokeWidth = 4,
  isDrawingEnabled = true,
}) => {
  const [currentAnnotation, setCurrentAnnotation] = useState(null);
  const [isDrawing, setIsDrawing] = useState(false);
  
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => isDrawingEnabled && !!selectedTool,
      onMoveShouldSetPanResponder: () => isDrawingEnabled && !!selectedTool,
      onPanResponderGrant: (evt, gestureState) => {
        if (!isDrawingEnabled || !selectedTool) return;
        
        const { locationX: x, locationY: y } = evt.nativeEvent;
        const timestamp = Date.now();
        const id = `anno-${timestamp}`;
        
        const newAnnotation = {
          id,
          type: selectedTool,
          color: selectedColor,
          strokeWidth: selectedStrokeWidth,
          points: [{ x, y }],
          startX: x,
          startY: y,
          endX: x,
          endY: y,
          text: '',
        };

        setCurrentAnnotation(newAnnotation);
        setIsDrawing(true);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      },
      onPanResponderMove: (evt, gestureState) => {
        if (!isDrawing || !currentAnnotation) return;
        
        const { locationX: x, locationY: y } = evt.nativeEvent;
        
        setCurrentAnnotation(prev => ({
          ...prev,
          points: [...prev.points, { x, y }],
          endX: x,
          endY: y,
        }));
      },
      onPanResponderRelease: () => {
        if (!isDrawing || !currentAnnotation) return;
        
        // Only save paths with more than 2 points for freehand drawing
        if (currentAnnotation.type === 'draw' && currentAnnotation.points.length < 2) {
          setCurrentAnnotation(null);
          setIsDrawing(false);
          return;
        }
        
        // For shapes, ensure we have valid dimensions
        if (['rectangle', 'circle', 'arrow'].includes(currentAnnotation.type)) {
          const { startX, startY, endX, endY } = currentAnnotation;
          if (Math.abs(endX - startX) < 10 || Math.abs(endY - startY) < 10) {
            // Too small, probably a click
            setCurrentAnnotation(null);
            setIsDrawing(false);
            return;
          }
        }
        
        onAddAnnotation(currentAnnotation);
        setCurrentAnnotation(null);
        setIsDrawing(false);
      },
    })
  ).current;

  // Render different annotation types
  const renderAnnotation = (annotation) => {
    if (!annotation) return null;
    
    switch (annotation.type) {
      case 'draw':
      case 'highlight':
        return renderPath(annotation);
        
      case 'rectangle':
        return (
          <Rect
            key={annotation.id}
            x={Math.min(annotation.startX, annotation.endX)}
            y={Math.min(annotation.startY, annotation.endY)}
            width={Math.abs(annotation.endX - annotation.startX)}
            height={Math.abs(annotation.endY - annotation.startY)}
            stroke={annotation.color}
            strokeWidth={annotation.strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            fillOpacity={annotation.type === 'highlight' ? 0.3 : 0}
          />
        );
        
      case 'circle':
        const radius = Math.sqrt(
          Math.pow(annotation.endX - annotation.startX, 2) + 
          Math.pow(annotation.endY - annotation.startY, 2)
        ) / 2;
        const centerX = (annotation.startX + annotation.endX) / 2;
        const centerY = (annotation.startY + annotation.endY) / 2;
        
        return (
          <Circle
            key={annotation.id}
            cx={centerX}
            cy={centerY}
            r={radius}
            stroke={annotation.color}
            strokeWidth={annotation.strokeWidth}
            fill="none"
            fillOpacity={annotation.type === 'highlight' ? 0.3 : 0}
          />
        );
        
      case 'arrow':
        return renderArrow(annotation);
        
      case 'text':
        return (
          <SvgText
            key={annotation.id}
            x={annotation.x || annotation.startX}
            y={annotation.y || annotation.startY}
            fill={annotation.color}
            fontSize={annotation.fontSize || 16}
          >
            {annotation.text}
          </SvgText>
        );
        
      case 'note':
        return renderNoteMarker(annotation);
        
      default:
        return null;
    }
  };

  // Render a path for freehand drawing
  const renderPath = (path) => {
    if (!path.points || path.points.length < 2) return null;
    
    let d = `M ${path.points[0].x} ${path.points[0].y}`;
    
    for (let i = 1; i < path.points.length; i++) {
      d += ` L ${path.points[i].x} ${path.points[i].y}`;
    }
    
    return (
      <Path
        key={path.id}
        d={d}
        stroke={path.color}
        strokeWidth={path.strokeWidth}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity={path.type === 'highlight' ? 0.5 : 1}
      />
    );
  };

  // Render an arrow
  const renderArrow = (annotation) => {
    const { startX, startY, endX, endY, color, strokeWidth } = annotation;
    
    // Calculate arrow head points
    const headLength = 15;
    const angle = Math.atan2(endY - startY, endX - startX);
    
    const x1 = endX - headLength * Math.cos(angle - Math.PI / 6);
    const y1 = endY - headLength * Math.sin(angle - Math.PI / 6);
    const x2 = endX - headLength * Math.cos(angle + Math.PI / 6);
    const y2 = endY - headLength * Math.sin(angle + Math.PI / 6);
    
    return (
      <G key={annotation.id}>
        <Path
          d={`M ${startX} ${startY} L ${endX} ${endY}`}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
        />
        <Path
          d={`M ${endX} ${endY} L ${x1} ${y1} L ${x2} ${y2} Z`}
          fill={color}
          stroke={color}
          strokeWidth={strokeWidth}
        />
      </G>
    );
  };

  // Render a note marker
  const renderNoteMarker = (note) => (
    <View
      key={note.id}
      style={[
        styles.noteMarker,
        {
          left: (note.x || note.startX) - 12,
          top: (note.y || note.startY) - 12,
          backgroundColor: note.color || '#FFEB3B',
        },
      ]}
    >
      <MaterialIcons name="note" size={24} color="#000" />
    </View>
  );

  return (
    <View 
      style={[styles.container, { width, height }]}
      {...panResponder.panHandlers}
    >
      <Svg width={width} height={height} style={styles.svg}>
        {/* Render all saved annotations */}
        {annotations
          .filter(anno => anno.id !== currentAnnotation?.id)
          .map(renderAnnotation)}
        
        {/* Render current drawing annotation */}
        {currentAnnotation && renderAnnotation(currentAnnotation)}
      </Svg>
      
      {/* Render note markers */}
      {annotations
        .filter(annotation => annotation.type === 'note')
        .map(renderNoteMarker)}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  svg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  noteMarker: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 2,
  },
});

export default AnnotationsLayer;
