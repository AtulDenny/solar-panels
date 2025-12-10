import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { 
  IconButton, 
  Text, 
  useTheme,
  Portal,
  Modal,
  TextInput,
  Button
} from 'react-native-paper';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, STROKE_WIDTHS } from '../../constants/AnnotationTypes';

const AnimatedView = Animated.createAnimatedComponent(View);

export default function AnnotationsToolbar({
  visible,
  onClose,
  onToolSelect,
  onColorSelect,
  onStrokeWidthSelect,
  selectedTool,
  selectedColor,
  selectedStrokeWidth,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
}) {
  const theme = useTheme();
  const [expanded, setExpanded] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [showNoteInput, setShowNoteInput] = useState(false);
  
  const slideAnim = React.useRef(new Animated.Value(0)).current;
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  const toggleExpanded = () => {
    const toValue = expanded ? 0 : 1;
    
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
    
    setExpanded(!expanded);
  };

  const handleToolSelect = (toolId) => {
    onToolSelect(toolId);
    if (toolId === 'note') {
      setShowNoteInput(true);
    }
  };

  const handleAddNote = () => {
    if (noteText.trim()) {
      onToolSelect('note', { text: noteText });
      setNoteText('');
      setShowNoteInput(false);
    }
  };

  if (!visible) return null;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surface }]}>
      <View style={styles.mainToolbar}>
        <View style={styles.toolbarItems}>
          {/* Undo/Redo Buttons */}
          <IconButton
            icon="undo"
            size={24}
            onPress={onUndo}
            disabled={!canUndo}
            color={canUndo ? theme.colors.primary : theme.colors.disabled}
          />
          <IconButton
            icon="redo"
            size={24}
            onPress={onRedo}
            disabled={!canRedo}
            color={canRedo ? theme.colors.primary : theme.colors.disabled}
          />
          
          {/* Tool Buttons */}
          {TOOLBAR_ITEMS.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.toolbarItem,
                selectedTool === item.id && {
                  backgroundColor: theme.colors.primary + '22',
                },
              ]}
              onPress={() => handleToolSelect(item.id)}
            >
              <MaterialCommunityIcons
                name={item.icon}
                size={24}
                color={
                  selectedTool === item.id 
                    ? theme.colors.primary 
                    : theme.colors.text
                }
              />
              <Text
                style={[
                  styles.toolbarLabel,
                  {
                    color:
                      selectedTool === item.id
                        ? theme.colors.primary
                        : theme.colors.text,
                  },
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.toolbarActions}>
          <IconButton
            icon={expanded ? 'chevron-down' : 'palette'}
            size={24}
            onPress={toggleExpanded}
            color={theme.colors.primary}
          />
          <IconButton
            icon="close"
            size={24}
            onPress={onClose}
            color={theme.colors.error}
          />
        </View>
      </View>

      {/* Color and Stroke Width Picker */}
      {expanded && (
        <AnimatedView
          style={[
            styles.colorPicker,
            {
              transform: [
                {
                  translateY: slideAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [60, 0],
                  }),
                },
              ],
              opacity: fadeAnim,
              backgroundColor: theme.colors.surface,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Color
          </Text>
          <View style={styles.colorsContainer}>
            {COLORS.map((color) => (
              <TouchableOpacity
                key={color}
                style={[
                  styles.colorOption,
                  {
                    backgroundColor: color,
                    borderColor:
                      selectedColor === color
                        ? theme.colors.primary
                        : 'transparent',
                  },
                ]}
                onPress={() => onColorSelect(color)}
              />
            ))}
          </View>

          <Text
            style={[
              styles.sectionTitle,
              { color: theme.colors.text, marginTop: 16 },
            ]}
          >
            Stroke Width
          </Text>
          <View style={styles.strokeWidthContainer}>
            {STROKE_WIDTHS.map((width) => (
              <TouchableOpacity
                key={width}
                style={[
                  styles.strokeWidthOption,
                  {
                    backgroundColor:
                      selectedStrokeWidth === width
                        ? theme.colors.primary
                        : theme.colors.surfaceVariant,
                    borderColor:
                      selectedStrokeWidth === width
                        ? theme.colors.primary
                        : theme.colors.outline,
                  },
                ]}
                onPress={() => onStrokeWidthSelect(width)}
              >
                <View
                  style={[
                    styles.strokeWidthPreview,
                    { width, backgroundColor: selectedColor || '#000' },
                  ]}
                />
              </TouchableOpacity>
            ))}
          </View>
        </AnimatedView>
      )}

      {/* Note Input Modal */}
      <Portal>
        <Modal
          visible={showNoteInput}
          onDismiss={() => setShowNoteInput(false)}
          contentContainerStyle={[
            styles.noteModal,
            { backgroundColor: theme.colors.surface },
          ]}
        >
          <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
            Add Note
          </Text>
          <TextInput
            mode="outlined"
            placeholder="Type your note here..."
            value={noteText}
            onChangeText={setNoteText}
            multiline
            numberOfLines={4}
            style={styles.noteInput}
            theme={{
              ...theme,
              colors: {
                ...theme.colors,
                text: theme.colors.text,
                placeholder: theme.colors.textSecondary,
              },
            }}
          />
          <View style={styles.modalActions}>
            <Button
              mode="outlined"
              onPress={() => setShowNoteInput(false)}
              style={styles.modalButton}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={handleAddNote}
              disabled={!noteText.trim()}
              style={styles.modalButton}
            >
              Add
            </Button>
          </View>
        </Modal>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
    paddingTop: 8,
    paddingBottom: 8,
  },
  mainToolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  toolbarItems: {
    flexDirection: 'row',
    flex: 1,
    flexWrap: 'wrap',
  },
  toolbarItem: {
    alignItems: 'center',
    padding: 8,
    borderRadius: 8,
    marginRight: 8,
    minWidth: 60,
  },
  toolbarLabel: {
    fontSize: 10,
    marginTop: 4,
    textAlign: 'center',
  },
  toolbarActions: {
    flexDirection: 'row',
  },
  colorPicker: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  colorsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  colorOption: {
    width: 32,
    height: 32,
    borderRadius: 16,
    margin: 4,
    borderWidth: 2,
  },
  strokeWidthContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  strokeWidthOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    borderWidth: 1,
  },
  strokeWidthPreview: {
    height: 2,
    borderRadius: 1,
  },
  noteModal: {
    padding: 20,
    margin: 20,
    borderRadius: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  noteInput: {
    marginBottom: 16,
    backgroundColor: 'transparent',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  modalButton: {
    marginLeft: 8,
  },
});
