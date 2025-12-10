import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  StyleSheet, 
  TouchableOpacity, 
  Dimensions, 
  Platform,
  ActivityIndicator,
  Alert,
  Linking,
  TextInput,
  KeyboardAvoidingView,
  ScrollView
} from 'react-native';
import { 
  Text, 
  Button, 
  useTheme, 
  IconButton, 
  Snackbar, 
  TextInput as PaperTextInput,
  HelperText,
  Chip,
  Portal,
  Dialog,
  ProgressBar,
  Avatar
} from 'react-native-paper';
import { Camera } from 'expo-camera';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { verifyInstallation } from '../../store/actions/installationActions';

const { width } = Dimensions.get('window');
const PREVIEW_SIZE = width - 40;

export default function VerificationScreen() {
  const theme = useTheme();
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useDispatch();
  const cameraRef = useRef(null);
  
  const { installationId } = route.params || {};
  const { loading } = useSelector(state => state.installations);
  
  const [hasPermission, setHasPermission] = useState(null);
  const [type, setType] = useState(Camera.Constants.Type.back);
  const [flashMode, setFlashMode] = useState(Camera.Constants.FlashMode.off);
  const [capturedImage, setCapturedImage] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [verificationNotes, setVerificationNotes] = useState('');
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [progress, setProgress] = useState(0);
  
  // Request camera permissions
  useEffect(() => {
    (async () => {
      if (Platform.OS !== 'web') {
        const { status } = await Camera.requestCameraPermissionsAsync();
        setHasPermission(status === 'granted');
        
        // Request media library permissions for gallery access
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      }
    })();
  }, []);

  const showSnackbar = (message) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  };
  
  const handleTakePicture = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
          base64: true,
          exif: false,
        });
        
        // Compress and resize the image
        const manipResult = await ImageManipulator.manipulateAsync(
          photo.uri,
          [{ resize: { width: 1200 } }],
          { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG, base64: true }
        );
        
        setCapturedImage({
          uri: manipResult.uri,
          base64: `data:image/jpeg;base64,${manipResult.base64}`,
          width: manipResult.width,
          height: manipResult.height,
        });
        
      } catch (error) {
        console.error('Error taking picture:', error);
        showSnackbar('Failed to take picture');
      }
    }
  };
  
  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: true,
      });
      
      if (!result.canceled) {
        const photo = result.assets[0];
        
        // Compress and resize the selected image
        const manipResult = await ImageManipulator.manipulateAsync(
          photo.uri,
          [{ resize: { width: 1200 } }],
          { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG, base64: true }
        );
        
        setCapturedImage({
          uri: manipResult.uri,
          base64: `data:image/jpeg;base64,${manipResult.base64}`,
          width: manipResult.width,
          height: manipResult.height,
        });
      }
    } catch (error) {
      console.error('Error picking image:', error);
      showSnackbar('Failed to pick image');
    }
  };
  
  const handleRetake = () => {
    setCapturedImage(null);
    setAnalysisResult(null);
    setVerificationNotes('');
  };
  
  const toggleFlash = () => {
    setFlashMode(
      flashMode === Camera.Constants.FlashMode.off
        ? Camera.Constants.FlashMode.torch
        : Camera.Constants.FlashMode.off
    );
  };
  
  const toggleCameraType = () => {
    setType(
      type === Camera.Constants.Type.back
        ? Camera.Constants.Type.front
        : Camera.Constants.Type.back
    );
  };
  
  const analyzeImage = async () => {
    if (!capturedImage) return;
    
    setIsAnalyzing(true);
    setProgress(0.1);
    
    try {
      // Simulate analysis progress
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          const newProgress = prev + 0.1;
          if (newProgress >= 0.9) {
            clearInterval(progressInterval);
            return 0.9;
          }
          return newProgress;
        });
      }, 200);
      
      // In a real app, you would send the image to your backend for analysis
      // For now, we'll simulate the API call with a timeout
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      clearInterval(progressInterval);
      setProgress(1);
      
      // Simulated analysis result
      const mockResult = {
        isSolarPanel: Math.random() > 0.2, // 80% chance of being a solar panel
        confidence: Math.floor(Math.random() * 30) + 70, // 70-100% confidence
        panelCount: Math.floor(Math.random() * 10) + 1, // 1-10 panels
        estimatedPower: Math.floor(Math.random() * 50) + 5, // 5-55 kW
        issues: Math.random() > 0.7 ? ['Shading detected', 'Panel misalignment'] : [],
        isVerified: Math.random() > 0.3, // 70% chance of passing verification
      };
      
      setAnalysisResult(mockResult);
      
      // Auto-generate some verification notes based on the result
      if (mockResult.isVerified) {
        setVerificationNotes('Installation appears to be properly installed and in good condition.');
      } else {
        setVerificationNotes('Issues detected: ' + 
          (mockResult.issues.length > 0 
            ? mockResult.issues.join(', ') 
            : 'Image quality may be too low for accurate verification.')
        );
      }
      
    } catch (error) {
      console.error('Error analyzing image:', error);
      showSnackbar('Failed to analyze image');
    } finally {
      setIsAnalyzing(false);
    }
  };
  
  const handleSubmitVerification = async () => {
    if (!analysisResult) return;
    
    try {
      const verificationData = {
        status: analysisResult.isVerified ? 'verified' : 'rejected',
        notes: verificationNotes,
        analysis: {
          confidence: analysisResult.confidence,
          panelCount: analysisResult.panelCount,
          estimatedPower: analysisResult.estimatedPower,
          issues: analysisResult.issues,
        },
        image: capturedImage.base64,
      };
      
      await dispatch(verifyInstallation(installationId, verificationData));
      
      showSnackbar('Verification submitted successfully');
      
      // Navigate back after a short delay
      setTimeout(() => {
        navigation.goBack();
      }, 1500);
      
    } catch (error) {
      console.error('Error submitting verification:', error);
      showSnackbar('Failed to submit verification');
    }
  };
  
  const renderCamera = () => (
    <View style={styles.cameraContainer}>
      <Camera
        ref={cameraRef}
        style={styles.camera}
        type={type}
        flashMode={flashMode}
        ratio="4:3"
      >
        <View style={styles.cameraOverlay}>
          <View style={styles.overlayTop}>
            <IconButton
              icon="close"
              color="#fff"
              size={32}
              onPress={() => navigation.goBack()}
              style={styles.closeButton}
            />
            <View style={styles.topRightButtons}>
              <IconButton
                icon={flashMode === Camera.Constants.FlashMode.off ? "flash-off" : "flash"}
                color="#fff"
                size={28}
                onPress={toggleFlash}
                style={styles.iconButton}
              />
              <IconButton
                icon="cached"
                color="#fff"
                size={28}
                onPress={toggleCameraType}
                style={styles.iconButton}
              />
            </View>
          </View>
          
          <View style={styles.captureArea}>
            <View style={styles.captureFrame} />
            <Text style={styles.captureHint}>Align solar panels within the frame</Text>
          </View>
          
          <View style={styles.cameraControls}>
            <TouchableOpacity 
              style={styles.galleryButton}
              onPress={handlePickImage}
            >
              <MaterialIcons name="photo-library" size={28} color="#fff" />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.captureButton}
              onPress={handleTakePicture}
              activeOpacity={0.8}
            >
              <View style={styles.captureButtonInner} />
            </TouchableOpacity>
            
            <View style={styles.placeholder} />
          </View>
        </View>
      </Camera>
    </View>
  );
  
  const renderPreview = () => (
    <View style={styles.previewContainer}>
      <View style={styles.previewHeader}>
        <IconButton
          icon="arrow-left"
          color={theme.colors.text}
          size={28}
          onPress={handleRetake}
        />
        <Text style={[styles.previewTitle, { color: theme.colors.text }]}>
          Verification Preview
        </Text>
        <View style={{ width: 48 }} />
      </View>
      
      <View style={styles.imageContainer}>
        {capturedImage && (
          <Image
            source={{ uri: capturedImage.uri }}
            style={styles.previewImage}
            resizeMode="contain"
          />
        )}
      </View>
      
      {isAnalyzing ? (
        <View style={styles.analysisContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[styles.analysisText, { color: theme.colors.text }]}>
            Analyzing image...
          </Text>
          <ProgressBar 
            progress={progress} 
            color={theme.colors.primary} 
            style={styles.progressBar} 
          />
        </View>
      ) : analysisResult ? (
        <View style={styles.resultContainer}>
          <View style={styles.resultHeader}>
            <View style={styles.verificationBadgeContainer}>
              <View 
                style={[
                  styles.verificationBadge,
                  { 
                    backgroundColor: analysisResult.isVerified 
                      ? 'rgba(76, 175, 80, 0.2)' 
                      : 'rgba(244, 67, 54, 0.2)' 
                  }
                ]}
              >
                {analysisResult.isVerified ? (
                  <MaterialIcons name="check-circle" size={24} color="#4CAF50" />
                ) : (
                  <MaterialIcons name="error" size={24} color="#F44336" />
                )}
                <Text 
                  style={[
                    styles.verificationText,
                    { 
                      color: analysisResult.isVerified ? '#4CAF50' : '#F44336',
                      marginLeft: 8,
                    }
                  ]}
                >
                  {analysisResult.isVerified ? 'Verified' : 'Verification Failed'}
                </Text>
              </View>
              <Text style={[styles.confidenceText, { color: theme.colors.text }]}>
                Confidence: {analysisResult.confidence}%
              </Text>
            </View>
          </View>
          
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, { color: theme.colors.text }]}>
                Panels Detected
              </Text>
              <Text style={[styles.statValue, { color: theme.colors.primary }]}>
                {analysisResult.panelCount}
              </Text>
            </View>
            
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, { color: theme.colors.text }]}>
                Estimated Power
              </Text>
              <Text style={[styles.statValue, { color: theme.colors.primary }]}>
                {analysisResult.estimatedPower} kW
              </Text>
            </View>
          </View>
          
          {analysisResult.issues.length > 0 && (
            <View style={styles.issuesContainer}>
              <Text style={[styles.issuesTitle, { color: theme.colors.text }]}>
                Issues Detected:
              </Text>
              <View style={styles.issuesList}>
                {analysisResult.issues.map((issue, index) => (
                  <View key={index} style={styles.issueItem}>
                    <MaterialIcons name="warning" size={18} color="#FFA000" />
                    <Text style={[styles.issueText, { color: theme.colors.text }]}>
                      {issue}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}
          
          <View style={styles.notesContainer}>
            <Text style={[styles.notesLabel, { color: theme.colors.text }]}>
              Verification Notes:
            </Text>
            <PaperTextInput
              value={verificationNotes}
              onChangeText={setVerificationNotes}
              multiline
              numberOfLines={4}
              mode="outlined"
              placeholder="Add any additional notes about this verification..."
              style={[styles.notesInput, { backgroundColor: theme.colors.surface }]}
              theme={{
                ...theme,
                colors: {
                  ...theme.colors,
                  text: theme.colors.text,
                  placeholder: theme.colors.placeholder,
                },
              }}
            />
          </View>
          
          <View style={styles.actionButtons}>
            <Button
              mode="outlined"
              onPress={handleRetake}
              style={[styles.button, { marginRight: 8 }]}
              contentStyle={styles.buttonContent}
            >
              Retake
            </Button>
            <Button
              mode="contained"
              onPress={() => setShowSubmitDialog(true)}
              style={styles.button}
              contentStyle={styles.buttonContent}
              loading={loading}
              disabled={loading}
            >
              Submit Verification
            </Button>
          </View>
        </View>
      ) : (
        <View style={styles.analysisPrompt}>
          <Button
            mode="contained"
            onPress={analyzeImage}
            icon="magnify"
            loading={isAnalyzing}
            disabled={isAnalyzing}
            style={styles.analyzeButton}
            contentStyle={styles.analyzeButtonContent}
          >
            Analyze Installation
          </Button>
        </View>
      )}
    </View>
  );
  
  if (hasPermission === null) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }
  
  if (hasPermission === false) {
    return (
      <View style={[styles.permissionContainer, { backgroundColor: theme.colors.background }]}>
        <MaterialIcons name="no-photography" size={64} color={theme.colors.primary} />
        <Text style={[styles.permissionText, { color: theme.colors.text }]}>
          Camera permission is required to verify installations.
        </Text>
        <Button
          mode="contained"
          onPress={() => Linking.openSettings()}
          style={styles.permissionButton}
        >
          Open Settings
        </Button>
      </View>
    );
  }
  
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {!capturedImage ? renderCamera() : renderPreview()}
      
      {/* Submit Confirmation Dialog */}
      <Portal>
        <Dialog 
          visible={showSubmitDialog} 
          onDismiss={() => setShowSubmitDialog(false)}
          style={styles.dialog}
        >
          <Dialog.Title>Submit Verification</Dialog.Title>
          <Dialog.Content>
            <Text style={{ color: theme.colors.text }}>
              Are you sure you want to submit this verification? This action cannot be undone.
            </Text>
            {!analysisResult.isVerified && (
              <View style={styles.warningContainer}>
                <MaterialIcons name="warning" size={24} color="#FFA000" />
                <Text style={[styles.warningText, { color: theme.colors.text }]}>
                  This installation did not pass verification. Please ensure all issues are properly documented.
                </Text>
              </View>
            )}
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowSubmitDialog(false)}>Cancel</Button>
            <Button 
              onPress={() => {
                setShowSubmitDialog(false);
                handleSubmitVerification();
              }}
              loading={loading}
              disabled={loading}
            >
              Submit
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
      
      {/* Snackbar for messages */}
      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
        style={styles.snackbar}
      >
        {snackbarMessage}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  permissionText: {
    fontSize: 16,
    textAlign: 'center',
    marginVertical: 16,
  },
  permissionButton: {
    marginTop: 16,
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'space-between',
  },
  overlayTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 40 : 16,
    paddingHorizontal: 8,
  },
  closeButton: {
    margin: 0,
  },
  topRightButtons: {
    flexDirection: 'row',
  },
  iconButton: {
    margin: 0,
  },
  captureArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureFrame: {
    width: PREVIEW_SIZE * 0.9,
    height: PREVIEW_SIZE * 0.6,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 12,
    backgroundColor: 'transparent',
  },
  captureHint: {
    color: '#fff',
    marginTop: 16,
    fontSize: 16,
    textAlign: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 8,
    borderRadius: 20,
  },
  cameraControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
  },
  galleryButton: {
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 25,
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  captureButtonInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#fff',
  },
  placeholder: {
    width: 50,
  },
  previewContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.12)',
  },
  previewTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  imageContainer: {
    width: '100%',
    height: 300,
    backgroundColor: '#f5f5f5',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  analysisContainer: {
    padding: 24,
    alignItems: 'center',
  },
  analysisText: {
    marginTop: 16,
    fontSize: 16,
  },
  progressBar: {
    width: '100%',
    height: 8,
    marginTop: 24,
    borderRadius: 4,
  },
  resultContainer: {
    padding: 16,
  },
  resultHeader: {
    marginBottom: 16,
  },
  verificationBadgeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  verificationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  verificationText: {
    fontSize: 16,
    fontWeight: '600',
  },
  confidenceText: {
    fontSize: 14,
    opacity: 0.8,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 16,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.03)',
    borderRadius: 8,
    marginHorizontal: 4,
  },
  statLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  issuesContainer: {
    marginTop: 16,
    marginBottom: 8,
  },
  issuesTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  issuesList: {
    marginLeft: 8,
  },
  issueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  issueText: {
    marginLeft: 8,
    fontSize: 14,
  },
  notesContainer: {
    marginTop: 16,
  },
  notesLabel: {
    fontSize: 14,
    marginBottom: 8,
    fontWeight: '500',
  },
  notesInput: {
    backgroundColor: '#fff',
  },
  actionButtons: {
    flexDirection: 'row',
    marginTop: 24,
    marginBottom: 16,
  },
  button: {
    flex: 1,
  },
  buttonContent: {
    height: 48,
  },
  analyzeButton: {
    borderRadius: 8,
  },
  analyzeButtonContent: {
    height: 52,
  },
  analysisPrompt: {
    padding: 24,
    alignItems: 'center',
  },
  dialog: {
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  warningContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    padding: 12,
    backgroundColor: 'rgba(255, 160, 0, 0.1)',
    borderRadius: 8,
  },
  warningText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
  },
  snackbar: {
    marginBottom: 80,
  },
});
