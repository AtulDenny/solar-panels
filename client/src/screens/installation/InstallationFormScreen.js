import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Platform, 
  KeyboardAvoidingView,
  Alert
} from 'react-native';
import { 
  Text, 
  TextInput, 
  Button, 
  useTheme, 
  Title, 
  Divider, 
  IconButton, 
  Chip, 
  ActivityIndicator,
  Snackbar,
  Portal,
  Dialog,
  HelperText,
  Switch,
  Menu,
  Avatar
} from 'react-native-paper';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import * as Location from 'expo-location';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { v4 as uuidv4 } from 'uuid';

// Actions
import { 
  addInstallation, 
  updateInstallation, 
  getInstallationById,
  uploadImage,
  uploadDocument
} from '../../store/actions/installationActions';

// Components
import ImageGrid from '../../components/ImageGrid';
import DocumentList from '../../components/DocumentList';
import LocationPicker from '../../components/LocationPicker';

// Validation Schema
const InstallationSchema = Yup.object().shape({
  name: Yup.string().required('Name is required'),
  address: Yup.string().required('Address is required'),
  capacity: Yup.number()
    .typeError('Must be a number')
    .positive('Must be greater than zero')
    .required('Capacity is required'),
  installationDate: Yup.date().required('Installation date is required'),
  notes: Yup.string(),
  location: Yup.object({
    type: Yup.string().required(),
    coordinates: Yup.array()
      .of(Yup.number())
      .length(2, 'Must have exactly 2 coordinates')
      .required('Location is required')
  })
});

const InstallationFormScreen = () => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const route = useRoute();
  const scrollViewRef = useRef();
  
  const isEditMode = route.params?.id ? true : false;
  const installationId = route.params?.id;
  
  const { currentInstallation, loading } = useSelector(state => ({
    currentInstallation: state.installations.currentInstallation,
    loading: state.installations.loading,
  }));
  
  const [images, setImages] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [location, setLocation] = useState(null);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Load installation data in edit mode
  useEffect(() => {
    if (isEditMode) {
      dispatch(getInstallationById(installationId));
    }
  }, [isEditMode, installationId, dispatch]);
  
  // Set form data when currentInstallation changes (edit mode)
  useEffect(() => {
    if (isEditMode && currentInstallation) {
      if (currentInstallation.images) {
        setImages(currentInstallation.images.map(img => ({
          id: img.id || uuidv4(),
          uri: img.url,
          type: 'image/jpeg',
          name: `installation_${currentInstallation.id}_${Date.now()}.jpg`,
        })));
      }
      
      if (currentInstallation.documents) {
        setDocuments(currentInstallation.documents.map(doc => ({
          id: doc.id || uuidv4(),
          uri: doc.url,
          name: doc.name || 'document.pdf',
          type: doc.type || 'application/pdf',
          size: doc.size || 0,
        })));
      }
      
      if (currentInstallation.location) {
        setLocation({
          coordinates: currentInstallation.location.coordinates,
          address: currentInstallation.address,
        });
      }
    }
  }, [currentInstallation, isEditMode]);
  
  // Request permissions
  useEffect(() => {
    (async () => {
      if (Platform.OS !== 'web') {
        const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
        const { status: mediaStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        const { status: locationStatus } = await Location.requestForegroundPermissionsAsync();
        
        if (cameraStatus !== 'granted' || mediaStatus !== 'granted') {
          showSnackbar('Camera and media library permissions are required');
        }
        
        if (locationStatus !== 'granted') {
          showSnackbar('Location permission is required for accurate mapping');
        }
      }
    })();
  }, []);
  
  const showSnackbar = (message) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  };
  
  const handleAddImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });
      
      if (!result.canceled) {
        const newImage = {
          id: uuidv4(),
          uri: result.assets[0].uri,
          type: 'image/jpeg',
          name: `installation_${Date.now()}.jpg`,
        };
        
        setImages([...images, newImage]);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      showSnackbar('Failed to pick image');
    }
  };
  
  const handleTakePhoto = async () => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });
      
      if (!result.canceled) {
        const newImage = {
          id: uuidv4(),
          uri: result.assets[0].uri,
          type: 'image/jpeg',
          name: `installation_${Date.now()}.jpg`,
        };
        
        setImages([...images, newImage]);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      showSnackbar('Failed to take photo');
    }
  };
  
  const handleRemoveImage = (imageId) => {
    setImages(images.filter(img => img.id !== imageId));
  };
  
  const handleAddDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });
      
      if (result.type === 'success') {
        const newDoc = {
          id: uuidv4(),
          uri: result.uri,
          name: result.name,
          type: result.mimeType || 'application/octet-stream',
          size: result.size || 0,
        };
        
        setDocuments([...documents, newDoc]);
      }
    } catch (error) {
      console.error('Error picking document:', error);
      showSnackbar('Failed to pick document');
    }
  };
  
  const handleRemoveDocument = (docId) => {
    setDocuments(documents.filter(doc => doc.id !== docId));
  };
  
  const handleLocationSelect = (selectedLocation) => {
    setLocation(selectedLocation);
    setShowLocationPicker(false);
  };
  
  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        showSnackbar('Location permission is required');
        return;
      }
      
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      
      // Reverse geocode to get address
      const address = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
      
      const formattedAddress = address[0]?.name || 'Current Location';
      
      setLocation({
        coordinates: [location.coords.longitude, location.coords.latitude],
        address: formattedAddress,
      });
      
      // Update form address field if empty
      if (formRef.current && !formRef.current.values.address) {
        formRef.current.setFieldValue('address', formattedAddress);
      }
      
      showSnackbar('Location updated');
    } catch (error) {
      console.error('Error getting location:', error);
      showSnackbar('Failed to get current location');
    }
  };
  
  const handleSubmit = async (values) => {
    try {
      setIsSubmitting(true);
      
      // Upload images and documents
      const uploadedImages = [];
      const uploadedDocuments = [];
      
      // Upload new images (only those with file:// URIs)
      for (const img of images) {
        if (img.uri.startsWith('file://')) {
          const formData = new FormData();
          formData.append('image', {
            uri: img.uri,
            type: img.type,
            name: img.name,
          });
          
          const response = await dispatch(uploadImage(formData));
          uploadedImages.push({
            url: response.url,
            id: img.id,
          });
        } else {
          // Already uploaded image
          uploadedImages.push({
            url: img.uri,
            id: img.id,
          });
        }
      }
      
      // Upload new documents (only those with file:// URIs)
      for (const doc of documents) {
        if (doc.uri.startsWith('file://')) {
          const formData = new FormData();
          formData.append('document', {
            uri: doc.uri,
            type: doc.type,
            name: doc.name,
          });
          
          const response = await dispatch(uploadDocument(formData));
          uploadedDocuments.push({
            url: response.url,
            name: doc.name,
            type: doc.type,
            size: doc.size,
            id: doc.id,
          });
        } else {
          // Already uploaded document
          uploadedDocuments.push({
            url: doc.uri,
            name: doc.name,
            type: doc.type,
            size: doc.size,
            id: doc.id,
          });
        }
      }
      
      // Prepare installation data
      const installationData = {
        ...values,
        images: uploadedImages,
        documents: uploadedDocuments,
        location: {
          type: 'Point',
          coordinates: location ? location.coordinates : [0, 0],
        },
      };
      
      // Add or update installation
      if (isEditMode) {
        await dispatch(updateInstallation(installationId, installationData, navigation));
        showSnackbar('Installation updated successfully');
      } else {
        await dispatch(addInstallation(installationData, navigation));
        showSnackbar('Installation added successfully');
      }
      
      // Navigate back after a short delay
      setTimeout(() => {
        navigation.goBack();
      }, 1500);
      
    } catch (error) {
      console.error('Error saving installation:', error);
      showSnackbar('Failed to save installation');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const formRef = useRef();
  
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Formik
        innerRef={formRef}
        initialValues={{
          name: currentInstallation?.name || '',
          address: currentInstallation?.address || '',
          capacity: currentInstallation?.capacity?.toString() || '',
          installationDate: currentInstallation?.installationDate 
            ? new Date(currentInstallation.installationDate).toISOString().split('T')[0] 
            : new Date().toISOString().split('T')[0],
          notes: currentInstallation?.notes || '',
          location: currentInstallation?.location || null,
        }}
        validationSchema={InstallationSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ handleChange, handleBlur, handleSubmit, values, errors, touched, setFieldValue }) => (
          <>
            <KeyboardAvoidingView 
              style={styles.keyboardAvoidingView}
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
            >
              <ScrollView 
                ref={scrollViewRef}
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
              >
                {/* Header */}
                <View style={[styles.header, { backgroundColor: theme.colors.primary }]}>
                  <IconButton
                    icon="arrow-left"
                    color="#fff"
                    size={24}
                    onPress={() => navigation.goBack()}
                    style={styles.backButton}
                  />
                  <Title style={styles.headerTitle}>
                    {isEditMode ? 'Edit Installation' : 'Add Installation'}
                  </Title>
                </View>
                
                {/* Form Fields */}
                <View style={styles.formContainer}>
                  {/* Images Section */}
                  <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                      <Text style={[styles.sectionTitle, { color: theme.colors.primary }]}>
                        Photos
                      </Text>
                      <View style={styles.sectionActions}>
                        <IconButton
                          icon="camera"
                          size={24}
                          color={theme.colors.primary}
                          onPress={handleTakePhoto}
                        />
                        <IconButton
                          icon="image-multiple"
                          size={24}
                          color={theme.colors.primary}
                          onPress={handleAddImage}
                        />
                      </View>
                    </View>
                    
                    <ImageGrid 
                      images={images}
                      onRemoveImage={handleRemoveImage}
                      emptyText="No photos added"
                    />
                    
                    <HelperText type="info" style={styles.helperText}>
                      Add clear photos of the solar installation
                    </HelperText>
                  </View>
                  
                  <Divider style={styles.divider} />
                  
                  {/* Basic Info Section */}
                  <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: theme.colors.primary }]}>
                      Basic Information
                    </Text>
                    
                    <TextInput
                      label="Installation Name *"
                      value={values.name}
                      onChangeText={handleChange('name')}
                      onBlur={handleBlur('name')}
                      error={touched.name && errors.name ? true : false}
                      style={styles.input}
                      mode="outlined"
                      left={<TextInput.Icon icon="home" />}
                    />
                    {touched.name && errors.name && (
                      <HelperText type="error" visible={!!errors.name}>
                        {errors.name}
                      </HelperText>
                    )}
                    
                    <TextInput
                      label="Address *"
                      value={values.address}
                      onChangeText={handleChange('address')}
                      onBlur={handleBlur('address')}
                      error={touched.address && errors.address ? true : false}
                      style={styles.input}
                      mode="outlined"
                      multiline
                      numberOfLines={2}
                      left={<TextInput.Icon icon="map-marker" />}
                    />
                    {touched.address && errors.address && (
                      <HelperText type="error" visible={!!errors.address}>
                        {errors.address}
                      </HelperText>
                    )}
                    
                    <View style={styles.row}>
                      <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                        <TextInput
                          label="Capacity (kW) *"
                          value={values.capacity}
                          onChangeText={handleChange('capacity')}
                          onBlur={handleBlur('capacity')}
                          error={touched.capacity && errors.capacity ? true : false}
                          style={styles.input}
                          mode="outlined"
                          keyboardType="numeric"
                          left={<TextInput.Icon icon="lightning-bolt" />}
                        />
                        {touched.capacity && errors.capacity && (
                          <HelperText type="error" visible={!!errors.capacity}>
                            {errors.capacity}
                          </HelperText>
                        )}
                      </View>
                      
                      <View style={[styles.inputGroup, { flex: 1 }]}>
                        <TextInput
                          label="Installation Date *"
                          value={values.installationDate}
                          onChangeText={handleChange('installationDate')}
                          onBlur={handleBlur('installationDate')}
                          error={touched.installationDate && errors.installationDate ? true : false}
                          style={styles.input}
                          mode="outlined"
                          left={<TextInput.Icon icon="calendar" />}
                          render={props => (
                            <TouchableOpacity
                              onPress={() => {
                                // Show date picker
                                // This is a simplified version - you might want to use a proper date picker
                                const today = new Date().toISOString().split('T')[0];
                                setFieldValue('installationDate', today);
                              }}
                            >
                              <TextInput
                                {...props}
                                editable={false}
                                value={values.installationDate}
                              />
                            </TouchableOpacity>
                          )}
                        />
                        {touched.installationDate && errors.installationDate && (
                          <HelperText type="error" visible={!!errors.installationDate}>
                            {errors.installationDate}
                          </HelperText>
                        )}
                      </View>
                    </View>
                    
                    <TextInput
                      label="Notes"
                      value={values.notes}
                      onChangeText={handleChange('notes')}
                      onBlur={handleBlur('notes')}
                      style={styles.input}
                      mode="outlined"
                      multiline
                      numberOfLines={3}
                      left={<TextInput.Icon icon="note" />}
                    />
                    <HelperText type="info" style={styles.helperText}>
                      Add any additional notes about this installation
                    </HelperText>
                  </View>
                  
                  <Divider style={styles.divider} />
                  
                  {/* Location Section */}
                  <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                      <Text style={[styles.sectionTitle, { color: theme.colors.primary }]}>
                        Location
                      </Text>
                      <View style={styles.sectionActions}>
                        <IconButton
                          icon="crosshairs-gps"
                          size={24}
                          color={theme.colors.primary}
                          onPress={getCurrentLocation}
                        />
                        <IconButton
                          icon="map-marker-radius"
                          size={24}
                          color={theme.colors.primary}
                          onPress={() => setShowLocationPicker(true)}
                        />
                      </View>
                    </View>
                    
                    {location ? (
                      <View style={styles.locationPreview}>
                        <MaterialCommunityIcons 
                          name="map-marker" 
                          size={24} 
                          color={theme.colors.primary} 
                          style={styles.locationIcon}
                        />
                        <Text style={[styles.locationText, { color: theme.colors.text }]}>
                          {location.address || 'Location selected'}
                        </Text>
                        <IconButton
                          icon="pencil"
                          size={20}
                          color={theme.colors.primary}
                          onPress={() => setShowLocationPicker(true)}
                          style={styles.editLocationButton}
                        />
                      </View>
                    ) : (
                      <Button 
                        mode="outlined" 
                        onPress={() => setShowLocationPicker(true)}
                        icon="map-marker-plus"
                        style={styles.addLocationButton}
                      >
                        Set Location
                      </Button>
                    )}
                    
                    {touched.location && errors.location && (
                      <HelperText type="error" visible={!!errors.location}>
                        {errors.location}
                      </HelperText>
                    )}
                    
                    <HelperText type="info" style={styles.helperText}>
                      Set the exact location of the solar installation
                    </HelperText>
                  </View>
                  
                  <Divider style={styles.divider} />
                  
                  {/* Documents Section */}
                  <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                      <Text style={[styles.sectionTitle, { color: theme.colors.primary }]}>
                        Documents
                      </Text>
                      <IconButton
                        icon="file-document-plus"
                        size={24}
                        color={theme.colors.primary}
                        onPress={handleAddDocument}
                      />
                    </View>
                    
                    <DocumentList 
                      documents={documents}
                      onRemoveDocument={handleRemoveDocument}
                      emptyText="No documents added"
                    />
                    
                    <HelperText type="info" style={styles.helperText}>
                      Upload PDFs, images, or other documents related to this installation
                    </HelperText>
                  </View>
                  
                  <View style={styles.spacer} />
                </View>
              </ScrollView>
              
              {/* Submit Button */}
              <View style={[styles.footer, { backgroundColor: theme.colors.surface }]}>
                <Button
                  mode="contained"
                  onPress={handleSubmit}
                  loading={isSubmitting}
                  disabled={isSubmitting}
                  style={styles.submitButton}
                  contentStyle={styles.submitButtonContent}
                >
                  {isEditMode ? 'Update Installation' : 'Add Installation'}
                </Button>
              </View>
            </KeyboardAvoidingView>
          </>
        )}
      </Formik>
      
      {/* Location Picker Modal */}
      <Portal>
        <Dialog 
          visible={showLocationPicker} 
          onDismiss={() => setShowLocationPicker(false)}
          style={styles.dialog}
        >
          <Dialog.Title>Select Location</Dialog.Title>
          <Dialog.Content>
            <LocationPicker
              initialLocation={location}
              onLocationSelect={handleLocationSelect}
              onClose={() => setShowLocationPicker(false)}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowLocationPicker(false)}>Cancel</Button>
            <Button 
              onPress={() => {
                if (location) {
                  setShowLocationPicker(false);
                } else {
                  showSnackbar('Please select a location');
                }
              }}
            >
              Done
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
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 40 : 16,
    paddingBottom: 16,
    elevation: 4,
  },
  backButton: {
    margin: 0,
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 8,
  },
  formContainer: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  sectionActions: {
    flexDirection: 'row',
  },
  input: {
    marginBottom: 8,
    backgroundColor: 'transparent',
  },
  inputGroup: {
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    marginHorizontal: -4,
  },
  helperText: {
    marginTop: -4,
    marginBottom: 8,
  },
  divider: {
    marginVertical: 8,
  },
  locationPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.23)',
    borderRadius: 4,
    padding: 12,
    marginBottom: 8,
  },
  locationIcon: {
    marginRight: 8,
  },
  locationText: {
    flex: 1,
    fontSize: 16,
  },
  editLocationButton: {
    margin: -8,
  },
  addLocationButton: {
    marginBottom: 8,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.12)',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  submitButton: {
    borderRadius: 8,
    elevation: 2,
  },
  submitButtonContent: {
    height: 48,
  },
  dialog: {
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  snackbar: {
    marginBottom: 80,
  },
  spacer: {
    height: 32,
  },
});

export default InstallationFormScreen;
