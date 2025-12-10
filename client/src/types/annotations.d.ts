import { ReactNode } from 'react';
import { ColorValue, ViewStyle, TextStyle, GestureResponderHandlers } from 'react-native';

export type AnnotationType = 'pen' | 'highlight' | 'text' | 'note' | 'rectangle' | 'circle' | 'arrow' | 'line';

export interface Point {
  x: number;
  y: number;
}

export interface BaseAnnotation {
  id: string;
  type: AnnotationType;
  color: ColorValue;
  strokeWidth: number;
  points: Point[];
  zIndex: number;
  isLocked?: boolean;
  isSelected?: boolean;
  rotation?: number;
  opacity?: number;
}

export interface TextAnnotation extends Omit<BaseAnnotation, 'points'> {
  type: 'text';
  text: string;
  position: Point;
  width?: number;
  height?: number;
  fontSize?: number;
  fontFamily?: string;
  textAlign?: 'left' | 'center' | 'right';
}

export interface NoteAnnotation extends Omit<BaseAnnotation, 'points'> {
  type: 'note';
  text: string;
  position: Point;
  isExpanded: boolean;
}

export type Annotation = BaseAnnotation | TextAnnotation | NoteAnnotation;

export interface AnnotationsContextType {
  annotations: Annotation[];
  selectedTool: AnnotationType;
  selectedColor: ColorValue;
  strokeWidth: number;
  isDrawing: boolean;
  currentAnnotation: Annotation | null;
  history: {
    past: Annotation[][];
    future: Annotation[][];
  };
  addAnnotation: (annotation: Annotation) => void;
  updateAnnotation: (id: string, updates: Partial<Annotation>) => void;
  removeAnnotation: (id: string) => void;
  clearAnnotations: () => void;
  setSelectedTool: (tool: AnnotationType) => void;
  setSelectedColor: (color: ColorValue) => void;
  setStrokeWidth: (width: number) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  selectAnnotation: (id: string | null) => void;
  deselectAll: () => void;
  lockAnnotation: (id: string, locked: boolean) => void;
  bringToFront: (id: string) => void;
  sendToBack: (id: string) => void;
  duplicateAnnotation: (id: string) => void;
  groupAnnotations: (ids: string[]) => void;
  ungroupAnnotations: (groupId: string) => void;
  exportAnnotations: () => string;
  importAnnotations: (data: string) => void;
}

export interface AnnotationsToolbarProps {
  style?: ViewStyle;
  buttonStyle?: ViewStyle;
  buttonLabelStyle?: TextStyle;
  colorPalette?: ColorValue[];
  strokeWidths?: number[];
  onToolChange?: (tool: AnnotationType) => void;
  onColorChange?: (color: ColorValue) => void;
  onStrokeWidthChange?: (width: number) => void;
  onUndo?: () => void;
  onRedo?: () => void;
  onClear?: () => void;
  onSave?: () => void;
  showUndoRedo?: boolean;
  showClear?: boolean;
  showSave?: boolean;
  showColorPicker?: boolean;
  showStrokeWidthPicker?: boolean;
  tools?: AnnotationType[];
  customTools?: {
    [key: string]: {
      icon: ReactNode;
      label: string;
    };
  };
}

export interface AnnotationsLayerProps {
  width: number;
  height: number;
  style?: ViewStyle;
  onAnnotationStart?: (annotation: Annotation) => void;
  onAnnotationUpdate?: (annotation: Annotation) => void;
  onAnnotationEnd?: (annotation: Annotation) => void;
  onAnnotationSelected?: (annotation: Annotation | null) => void;
  onAnnotationsChange?: (annotations: Annotation[]) => void;
  renderCustomAnnotation?: (annotation: Annotation) => ReactNode;
  testID?: string;
  disabled?: boolean;
  children?: ReactNode;
}

export interface TextEditorProps {
  visible: boolean;
  initialText?: string;
  initialPosition?: Point;
  initialColor?: ColorValue;
  onSave: (text: string, position: Point, color: ColorValue) => void;
  onDismiss: () => void;
  style?: ViewStyle;
  inputStyle?: TextStyle;
  buttonStyle?: ViewStyle;
  buttonTextStyle?: TextStyle;
  colorPalette?: ColorValue[];
  testID?: string;
}

export interface NoteEditorProps {
  note?: {
    id: string;
    text: string;
    color: ColorValue;
    x: number;
    y: number;
  };
  onSave: (note: {
    id: string;
    text: string;
    color: ColorValue;
    x: number;
    y: number;
  }) => void;
  onDismiss: () => void;
  visible?: boolean;
  style?: ViewStyle;
  headerStyle?: ViewStyle;
  contentStyle?: ViewStyle;
  inputStyle?: TextStyle;
  colorPalette?: ColorValue[];
  testID?: string;
}

export interface AnnotationHandlers extends GestureResponderHandlers {
  onStartShouldSetResponder: () => boolean;
  onMoveShouldSetResponder: () => boolean;
  onResponderGrant: (e: any) => void;
  onResponderMove: (e: any) => void;
  onResponderRelease: () => void;
  onResponderTerminate: () => void;
}

export interface UseAnnotationsHook {
  annotations: Annotation[];
  selectedTool: AnnotationType;
  selectedColor: ColorValue;
  strokeWidth: number;
  isDrawing: boolean;
  currentAnnotation: Annotation | null;
  canUndo: boolean;
  canRedo: boolean;
  addAnnotation: (annotation: Annotation) => void;
  updateAnnotation: (id: string, updates: Partial<Annotation>) => void;
  removeAnnotation: (id: string) => void;
  clearAnnotations: () => void;
  setSelectedTool: (tool: AnnotationType) => void;
  setSelectedColor: (color: ColorValue) => void;
  setStrokeWidth: (width: number) => void;
  undo: () => void;
  redo: () => void;
  selectAnnotation: (id: string | null) => void;
  deselectAll: () => void;
  lockAnnotation: (id: string, locked: boolean) => void;
  bringToFront: (id: string) => void;
  sendToBack: (id: string) => void;
  duplicateAnnotation: (id: string) => void;
  groupAnnotations: (ids: string[]) => void;
  ungroupAnnotations: (groupId: string) => void;
  exportAnnotations: () => string;
  importAnnotations: (data: string) => void;
}
