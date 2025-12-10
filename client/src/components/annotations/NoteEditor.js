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
import { 
  Button, 
  useTheme, 
  Portal, 
  Modal, 
  Text, 
  IconButton,
  Menu,
  Divider,
  Colors
} from 'react-native-paper';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../../constants/AnnotationTypes';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const NoteEditor = ({ 
  note, 
  onSave, 
  onDismiss,
  visible = true
}) => {
  const theme = useTheme();
  const [text, setText] = useState(note?.text || '');
  const [color, setColor] = useState(note?.color || COLORS[0]);
  const [position, setPosition] = useState({ 
    x: note?.x || SCREEN_WIDTH / 2 - 150, 
    y: note?.y || SCREEN_HEIGHT / 2 - 100 
  });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [showColorMenu, setShowColorMenu] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    if (note) {
      setText(note.text || '');
      setColor(note.color || COLORS[0]);
      setPosition({
        x: note.x || position.x,
        y: note.y || position.y,
      });
    }
  }, [note]);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: visible ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [visible]);

  const handleSave = () => {
    onSave({
      ...note,
      text: text.trim(),
      color,
      x: position.x,
      y: position.y,
      type: 'note',
    });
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
    const boundedX = Math.max(0, Math.min(newX, SCREEN_WIDTH - 300));
    const boundedY = Math.max(0, Math.min(newY, SCREEN_HEIGHT - 200));
    
    setPosition({
      x: boundedX,
      y: boundedY,
    });
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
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
            backgroundColor: color,
            opacity: fadeAnim,
            height: isExpanded ? 300 : 200,
            transform: [
              { translateY: fadeAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [20, 0],
              })},
            ],
          },
        ]}
      >
        <View 
          style={styles.header}
          onStartShouldSetResponder={() => true}
          onResponderGrant={handleDragStart}
          onResponderMove={handleDragMove}
          onResponderRelease={handleDragEnd}
          onResponderTerminate={handleDragEnd}
        >
          <View style={styles.headerLeft}>
            <MaterialIcons 
              name="drag-handle" 
              size={24} 
              color="rgba(0,0,0,0.7)" 
            />
            <Text style={styles.title}>Note</Text>
          </View>
          
          <View style={styles.headerRight}>
            <Menu
              visible={showColorMenu}
              onDismiss={() => setShowColorMenu(false)}
              anchor={
                <TouchableOpacity 
                  onPress={() => setShowColorMenu(true)}
                  style={styles.colorPreview}
                >
                  <View style={[styles.colorDot, { backgroundColor: color }]} />
                  <MaterialIcons 
                    name="arrow-drop-down" 
                    size={24} 
                    color="rgba(0,0,0,0.7)" 
                  />
                </TouchableOpacity>
              }
            >
              <View style={styles.colorMenu}>
                {COLORS.map((c) => (
                  <TouchableOpacity
                    key={c}
                    style={[styles.colorOption, { backgroundColor: c }]}
                    onPress={() => {
                      setColor(c);
                      setShowColorMenu(false);
                    }}
                  />
                ))}
              </View>
            </Menu>
            
            <IconButton
              icon={isExpanded ? 'chevron-down' : 'chevron-up'}
              size={24}
              onPress={toggleExpand}
              iconColor="rgba(0,0,0,0.7)"
            />
            
            <IconButton
              icon="close"
              size={24}
              onPress={onDismiss}
              iconColor="rgba(0,0,0,0.7)"
            />
          </View>
        </View>
        
        <View style={styles.content}>
          <TextInput
            autoFocus
            value={text}
            onChangeText={setText}
            multiline
            placeholder="Type your note here..."
            placeholderTextColor="rgba(0,0,0,0.5)"
            style={[
              styles.input,
              {
                color: '#000',
                backgroundColor: 'rgba(255,255,255,0.2)',
              },
            ]}
          />
          
          <View style={styles.footer}>
            <Button 
              mode="contained" 
              onPress={handleSave}
              disabled={!text.trim()}
              style={styles.saveButton}
              labelStyle={{ color: '#000' }}
            >
              Save Note
            </Button>
          </View>
        </View>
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
    width: 300,
    borderRadius: 8,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '500',
    color: 'rgba(0,0,0,0.8)',
  },
  colorPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
  },
  colorDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.2)',
  },
  colorMenu: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: 200,
    padding: 8,
    backgroundColor: '#fff',
    borderRadius: 4,
  },
  colorOption: {
    width: 24,
    height: 24,
    borderRadius: 12,
    margin: 4,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.2)',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  input: {
    flex: 1,
    borderRadius: 4,
    padding: 12,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  footer: {
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  saveButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
});

export default NoteEditor;
