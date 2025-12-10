import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  StyleSheet, 
  TextInput, 
  Keyboard, 
  Platform,
  TouchableWithoutFeedback,
  Animated,
  KeyboardAvoidingView,
  TouchableOpacity,
  Dimensions
} from 'react-native';
import { Button, useTheme, Portal, Modal, Text } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const TextEditor = ({ 
  annotation, 
  onSave, 
  onDismiss,
  visible = true
}) => {
  const theme = useTheme();
  const [text, setText] = useState(annotation?.text || '');
  const [position, setPosition] = useState({ 
    x: annotation?.x || SCREEN_WIDTH / 2 - 100, 
    y: annotation?.y || SCREEN_HEIGHT / 2 - 50 
  });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (annotation) {
      setText(annotation.text || '');
      setPosition({
        x: annotation.x || position.x,
        y: annotation.y || position.y,
      });
    }
  }, [annotation]);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: visible ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [visible]);

  const handleSave = () => {
    if (text.trim()) {
      onSave({
        ...annotation,
        text: text.trim(),
        x: position.x,
        y: position.y,
        type: 'text',
      });
    }
    onDismiss();
  };

  const handleDragStart = (e) => {
    setDragStart({
      x: e.nativeEvent.pageX - position.x,
      y: e.nativeEvent.pageY - position.y,
    });
    setIsDragging(true);
  };

  const handleDragMove = (e) => {
    if (!isDragging) return;
    
    const newX = e.nativeEvent.pageX - dragStart.x;
    const newY = e.nativeEvent.pageY - dragStart.y;
    
    // Keep within screen bounds
    const boundedX = Math.max(0, Math.min(newX, SCREEN_WIDTH - 200));
    const boundedY = Math.max(0, Math.min(newY, SCREEN_HEIGHT - 100));
    
    setPosition({
      x: boundedX,
      y: boundedY,
    });
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  if (!visible) return null;

  return (
    <Portal>
      <TouchableWithoutFeedback onPress={onDismiss}>
        <Animated.View 
          style={[styles.overlay, { opacity: fadeAnim }]} 
          pointerEvents="box-none"
        />
      </TouchableWithoutFeedback>
      
      <Animated.View 
        style={[
          styles.container,
          {
            left: position.x,
            top: position.y,
            backgroundColor: theme.colors.surface,
            shadowColor: theme.colors.shadow,
            opacity: fadeAnim,
            transform: [
              { translateY: fadeAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [20, 0],
              })},
            ],
          },
        ]}
      >
        <TouchableWithoutFeedback 
          onPressIn={handleDragStart}
          onPressOut={handleDragEnd}
          onResponderMove={handleDragMove}
          onMoveShouldSetResponder={() => true}
        >
          <View style={styles.header}>
            <MaterialIcons 
              name="drag-handle" 
              size={24} 
              color={theme.colors.text} 
            />
            <View style={styles.buttons}>
              <Button 
                mode="text" 
                onPress={onDismiss}
                textColor={theme.colors.error}
                compact
              >
                Cancel
              </Button>
              <Button 
                mode="contained" 
                onPress={handleSave}
                disabled={!text.trim()}
                compact
              >
                Save
              </Button>
            </View>
          </View>
        </TouchableWithoutFeedback>
        
        <TextInput
          autoFocus
          value={text}
          onChangeText={setText}
          multiline
          placeholder="Enter text..."
          placeholderTextColor={theme.colors.placeholder}
          style={[
            styles.input,
            {
              color: theme.colors.text,
              backgroundColor: theme.colors.surfaceVariant,
              borderColor: theme.colors.outline,
            },
          ]}
        />
      </Animated.View>
    </Portal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  container: {
    position: 'absolute',
    width: 250,
    borderRadius: 8,
    padding: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  buttons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    minHeight: 100,
    borderWidth: 1,
    borderRadius: 4,
    padding: 8,
    textAlignVertical: 'top',
  },
});

export default TextEditor;
