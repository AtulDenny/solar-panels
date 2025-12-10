import React, { useState, useRef, useCallback, useEffect } from 'react';
import { 
  View, 
  StyleSheet, 
  Dimensions, 
  ScrollView, 
  SafeAreaView, 
  TouchableOpacity, 
  Text,
  Alert,
  Platform
} from 'react-native';
import { Appbar, useTheme, Button, Portal, Modal, ActivityIndicator } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';

// Import annotation components
import { 
  AnnotationsProvider,
  AnnotationsToolbar,
  AnnotationsLayer,
  useAnnotations
} from '../../components/annotations';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Mock document data
const MOCK_DOCUMENT = {
  id: 'doc-123',
  title: 'Sample Document',
  content: 'This is a sample document content.\n\nYou can add annotations, highlight text, and add notes to this document.',
  pages: [
    {
      pageNumber: 1,
      content: 'Page 1 content...',
      width: SCREEN_WIDTH - 40,
      height: SCREEN_HEIGHT * 0.7,
    },
  ],
};

const DocumentScreen = ({ route }) => {
  const theme = useTheme();
  const navigation = useNavigation();
  const [currentPage, setCurrentPage] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showToolbar, setShowToolbar] = useState(true);
  
  // Simulate document loading
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);
    
    return () => clearTimeout(timer);
  }, []);

  const handleSave = async () => {
    try {
      setIsSaving(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      Alert.alert('Success', 'Document saved successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to save document');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToolbarToggle = () => {
    setShowToolbar(!showToolbar);
  };

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <AnnotationsProvider>
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Appbar.Header style={{ backgroundColor: theme.colors.surface }}>
          <Appbar.BackAction onPress={() => navigation.goBack()} />
          <Appbar.Content title={MOCK_DOCUMENT.title} subtitle={`Page ${currentPage + 1} of ${MOCK_DOCUMENT.pages.length}`} />
          <Appbar.Action 
            icon="content-save" 
            onPress={handleSave} 
            disabled={isSaving}
            loading={isSaving}
          />
          <Appbar.Action 
            icon={showToolbar ? 'eye-off' : 'eye'} 
            onPress={handleToolbarToggle}
          />
        </Appbar.Header>

        <View style={styles.content}>
          <ScrollView 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <DocumentPage 
              page={MOCK_DOCUMENT.pages[currentPage]} 
              showToolbar={showToolbar}
            />
          </ScrollView>
        </View>
      </SafeAreaView>
    </AnnotationsProvider>
  );
};

const DocumentPage = ({ page, showToolbar }) => {
  const { 
    annotations, 
    selectedTool, 
    setSelectedTool, 
    clearAnnotations,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useAnnotations();
  
  const theme = useTheme();
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const handleClearAll = () => {
    setShowClearConfirm(true);
  };

  const confirmClearAll = () => {
    clearAnnotations();
    setShowClearConfirm(false);
  };

  return (
    <View style={styles.pageContainer}>
      {/* Document Content */}
      <View 
        style={[
          styles.documentContainer, 
          { 
            width: page.width, 
            minHeight: page.height,
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.outline,
            elevation: 2,
          }
        ]}
      >
        <AnnotationsLayer
          width={page.width}
          height={page.height}
          style={styles.annotationsLayer}
        />
        
        {/* Mock document content */}
        <View style={styles.documentContent}>
          <Text style={[styles.documentText, { color: theme.colors.onSurface }]}>
            {MOCK_DOCUMENT.content}
          </Text>
        </View>
      </View>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        onPress={() => setSelectedTool(prev => prev === 'pen' ? 'select' : 'pen')}
      >
        <MaterialIcons 
          name={selectedTool === 'pen' ? 'pan-tool' : 'edit'} 
          size={24} 
          color="white" 
        />
      </TouchableOpacity>

      {/* Annotations Toolbar */}
      {showToolbar && (
        <View style={[styles.toolbarContainer, { backgroundColor: theme.colors.surface }]}>
          <AnnotationsToolbar
            style={styles.toolbar}
            onUndo={canUndo ? undo : null}
            onRedo={canRedo ? redo : null}
            onClear={handleClearAll}
            onSave={() => console.log('Save annotations')}
            showUndoRedo
            showClear
            showSave={false}
          />
        </View>
      )}

      {/* Clear Confirmation Modal */}
      <Portal>
        <Modal
          visible={showClearConfirm}
          onDismiss={() => setShowClearConfirm(false)}
          contentContainerStyle={[styles.modal, { backgroundColor: theme.colors.surface }]}
        >
          <Text style={[styles.modalTitle, { color: theme.colors.onSurface }]}>
            Clear All Annotations
          </Text>
          <Text style={[styles.modalText, { color: theme.colors.onSurfaceVariant }]}>
            Are you sure you want to clear all annotations? This action cannot be undone.
          </Text>
          <View style={styles.modalActions}>
            <Button 
              mode="outlined" 
              onPress={() => setShowClearConfirm(false)}
              style={styles.modalButton}
            >
              Cancel
            </Button>
            <Button 
              mode="contained" 
              onPress={confirmClearAll}
              style={[styles.modalButton, { marginLeft: 10 }]}
              buttonColor={theme.colors.error}
            >
              Clear All
            </Button>
          </View>
        </Modal>
      </Portal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  pageContainer: {
    alignItems: 'center',
    paddingBottom: 20,
  },
  documentContainer: {
    borderRadius: 8,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  documentContent: {
    padding: 20,
  },
  documentText: {
    fontSize: 16,
    lineHeight: 24,
  },
  annotationsLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
  },
  toolbarContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
    elevation: 4,
  },
  toolbar: {
    paddingVertical: 8,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 80,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    zIndex: 100,
  },
  modal: {
    backgroundColor: 'white',
    padding: 20,
    margin: 20,
    borderRadius: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  modalText: {
    fontSize: 16,
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  modalButton: {
    minWidth: 100,
  },
});

export default DocumentScreen;
