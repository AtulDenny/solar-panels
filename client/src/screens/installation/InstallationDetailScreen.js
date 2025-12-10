import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Dimensions, 
  Linking, 
  ActivityIndicator,
  Share,
  Platform
} from 'react-native';
import { 
  Text, 
  Card, 
  Title, 
  Paragraph, 
  useTheme, 
  Button, 
  Divider, 
  IconButton, 
  Chip,
  Snackbar,
  Portal,
  Dialog,
  TextInput,
  Menu,
  Avatar
} from 'react-native-paper';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { useRoute, useNavigation, useFocusEffect } from '@react-navigation/native';
import { getInstallationById, deleteInstallation } from '../../store/actions/installationActions';
import { format } from 'date-fns';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';

const { width, height } = Dimensions.get('window');
const ASPECT_RATIO = width / 320;
const LATITUDE_DELTA = 0.0922;
const LONGITUDE_DELTA = LATITUDE_DELTA * ASPECT_RATIO;

const InstallationDetailScreen = () => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const route = useRoute();
  const navigation = useNavigation();
  const { id } = route.params;
  
  const { installation, loading } = useSelector(state => ({
    installation: state.installations.currentInstallation,
    loading: state.installations.loading,
  }));
  
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [region, setRegion] = useState({
    latitude: 0,
    longitude: 0,
    latitudeDelta: LATITUDE_DELTA,
    longitudeDelta: LONGITUDE_DELTA,
  });

  // Load installation data
  const loadInstallation = useCallback(async () => {
    try {
      await dispatch(getInstallationById(id));
    } catch (error) {
      console.error('Error loading installation:', error);
      showSnackbar('Failed to load installation details');
    }
  }, [id, dispatch]);

  // Load data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadInstallation();
      
      // Request location permission if needed
      (async () => {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          console.log('Location permission denied');
        }
      })();
      
      return () => {};
    }, [loadInstallation])
  );

  // Update region when installation data changes
  useEffect(() => {
    if (installation?.location?.coordinates) {
      const [longitude, latitude] = installation.location.coordinates;
      setRegion({
        latitude,
        longitude,
        latitudeDelta: LATITUDE_DELTA,
        longitudeDelta: LONGITUDE_DELTA,
      });
    }
  }, [installation]);

  const showSnackbar = (message) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  };

  const handleEdit = () => {
    navigation.navigate('EditInstallation', { id });
  };

  const handleDelete = async () => {
    try {
      await dispatch(deleteInstallation(id, navigation));
      navigation.goBack();
    } catch (error) {
      console.error('Error deleting installation:', error);
      showSnackbar('Failed to delete installation');
    } finally {
      setDeleteDialogVisible(false);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out this solar installation: ${installation.name}\n\nAddress: ${installation.address}\nStatus: ${installation.status}\nCapacity: ${installation.capacity} kW`,
        title: installation.name,
      });
    } catch (error) {
      console.error('Error sharing:', error);
      showSnackbar('Failed to share installation');
    }
  };

  const handleOpenMaps = () => {
    if (installation?.location?.coordinates) {
      const [longitude, latitude] = installation.location.coordinates;
      const url = Platform.select({
        ios: `maps:${latitude},${longitude}?q=${latitude},${longitude}`,
        android: `geo:${latitude},${longitude}?q=${latitude},${longitude}(${encodeURIComponent(installation.name)})`,
      });
      
      Linking.openURL(url).catch(err => {
        console.error('Error opening maps:', err);
        showSnackbar('Could not open maps');
      });
    }
  };

  const handleDownloadImage = async (imageUrl) => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      
      if (status !== 'granted') {
        showSnackbar('Permission to access media library is required');
        return;
      }
      
      const fileUri = FileSystem.documentDirectory + `solar_install_${Date.now()}.jpg`;
      
      const downloadResumable = FileSystem.createDownloadResumable(
        imageUrl,
        fileUri
      );
      
      const { uri } = await downloadResumable.downloadAsync();
      const asset = await MediaLibrary.createAssetAsync(uri);
      await MediaLibrary.createAlbumAsync('SolarVerify', asset, false);
      
      showSnackbar('Image saved to gallery');
    } catch (error) {
      console.error('Error downloading image:', error);
      showSnackbar('Failed to save image');
    }
  };

  const getStatusColor = () => {
    switch (installation?.status) {
      case 'verified':
        return '#4CAF50';
      case 'pending':
        return '#FFC107';
      case 'rejected':
        return '#F44336';
      default:
        return '#9E9E9E';
    }
  };

  const renderImageGallery = () => {
    if (!installation?.images || installation.images.length === 0) {
      return (
        <View style={[styles.emptyGallery, { backgroundColor: theme.colors.surface }]}>
          <MaterialCommunityIcons 
            name="image-off" 
            size={48} 
            color={theme.colors.placeholder} 
          />
          <Text style={[styles.emptyGalleryText, { color: theme.colors.text }]}>
            No images available
          </Text>
          <Button 
            mode="contained" 
            onPress={() => navigation.navigate('Verification', { installationId: id })}
            style={styles.addPhotoButton}
            icon="camera"
          >
            Add Photos
          </Button>
        </View>
      );
    }

    return (
      <View style={styles.galleryContainer}>
        <View style={styles.mainImageContainer}>
          <TouchableOpacity 
            style={styles.navButtonLeft}
            onPress={() => setCurrentImageIndex(prev => Math.max(0, prev - 1))}
            disabled={currentImageIndex === 0}
          >
            <MaterialIcons 
              name="chevron-left" 
              size={32} 
              color={currentImageIndex === 0 ? 'transparent' : '#fff'} 
            />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.imageWrapper}
            onPress={() => navigation.navigate('ImageGallery', { 
              images: installation.images,
              initialIndex: currentImageIndex 
            })}
            activeOpacity={0.9}
          >
            <Image 
              source={{ uri: installation.images[currentImageIndex] }} 
              style={styles.mainImage} 
              resizeMode="cover"
            />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.navButtonRight}
            onPress={() => setCurrentImageIndex(prev => Math.min(installation.images.length - 1, prev + 1))}
            disabled={currentImageIndex === installation.images.length - 1}
          >
            <MaterialIcons 
              name="chevron-right" 
              size={32} 
              color={currentImageIndex === installation.images.length - 1 ? 'transparent' : '#fff'} 
            />
          </TouchableOpacity>
          
          <View style={styles.imageCountContainer}>
            <Text style={styles.imageCountText}>
              {currentImageIndex + 1} / {installation.images.length}
            </Text>
          </View>
        </View>
        
        {installation.images.length > 1 && (
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.thumbnailContainer}
          >
            {installation.images.map((img, index) => (
              <TouchableOpacity 
                key={index} 
                onPress={() => setCurrentImageIndex(index)}
                style={[
                  styles.thumbnailWrapper,
                  index === currentImageIndex && styles.selectedThumbnail
                ]}
              >
                <Image 
                  source={{ uri: img }} 
                  style={styles.thumbnail} 
                  resizeMode="cover"
                />
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
        
        <View style={styles.imageActions}>
          <Button 
            icon="download" 
            mode="outlined" 
            onPress={() => handleDownloadImage(installation.images[currentImageIndex])}
            style={styles.imageActionButton}
          >
            Save
          </Button>
          <Button 
            icon="share-variant" 
            mode="outlined" 
            onPress={() => Sharing.shareAsync(installation.images[currentImageIndex])}
            style={styles.imageActionButton}
          >
            Share
          </Button>
        </View>
      </View>
    );
  };

  const renderVerificationStatus = () => {
    if (!installation) return null;
    
    return (
      <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
        <Card.Content>
          <View style={styles.sectionHeader}>
            <Title style={[styles.sectionTitle, { color: theme.colors.primary }]}>
              Verification Status
            </Title>
            <Chip 
              style={[styles.statusChip, { backgroundColor: `${getStatusColor()}20` }]}
              textStyle={{ color: getStatusColor() }}
            >
              {installation.status?.charAt(0).toUpperCase() + installation.status?.slice(1)}
            </Chip>
          </View>
          
          <Divider style={styles.divider} />
          
          <View style={styles.infoRow}>
            <MaterialCommunityIcons 
              name="calendar-check" 
              size={20} 
              color={theme.colors.primary} 
              style={styles.infoIcon} 
            />
            <View>
              <Text style={styles.infoLabel}>Last Verified</Text>
              <Text style={[styles.infoValue, { color: theme.colors.text }]}>
                {installation.lastVerified 
                  ? format(new Date(installation.lastVerified), 'MMM d, yyyy')
                  : 'Not verified yet'}
              </Text>
            </View>
          </View>
          
          {installation.verificationNotes && (
            <View style={styles.notesContainer}>
              <Text style={[styles.notesLabel, { color: theme.colors.text }]}>
                Verification Notes:
              </Text>
              <Text style={[styles.notesText, { color: theme.colors.text }]}>
                {installation.verificationNotes}
              </Text>
            </View>
          )}
          
          {installation.status !== 'verified' && (
            <Button 
              mode="contained" 
              onPress={() => navigation.navigate('Verification', { installationId: id })}
              style={styles.verifyButton}
              icon="camera"
            >
              {installation.status === 'pending' ? 'Continue Verification' : 'Start Verification'}
            </Button>
          )}
        </Card.Content>
      </Card>
    );
  };

  const renderInstallationDetails = () => {
    if (!installation) return null;
    
    return (
      <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
        <Card.Content>
          <Title style={[styles.sectionTitle, { color: theme.colors.primary }]}>
            Installation Details
          </Title>
          
          <Divider style={styles.divider} />
          
          <View style={styles.detailsGrid}>
            <View style={styles.detailItem}>
              <Text style={[styles.detailLabel, { color: theme.colors.text }]}>Name</Text>
              <Text style={[styles.detailValue, { color: theme.colors.text }]}>{installation.name}</Text>
            </View>
            
            <View style={styles.detailItem}>
              <Text style={[styles.detailLabel, { color: theme.colors.text }]}>ID</Text>
              <Text style={[styles.detailValue, { color: theme.colors.text }]}>{installation.id || 'N/A'}</Text>
            </View>
            
            <View style={styles.detailItem}>
              <Text style={[styles.detailLabel, { color: theme.colors.text }]}>Capacity</Text>
              <Text style={[styles.detailValue, { color: theme.colors.text }]}>
                {installation.capacity ? `${installation.capacity} kW` : 'N/A'}
              </Text>
            </View>
            
            <View style={styles.detailItem}>
              <Text style={[styles.detailLabel, { color: theme.colors.text }]}>Installation Date</Text>
              <Text style={[styles.detailValue, { color: theme.colors.text }]}>
                {installation.installationDate 
                  ? format(new Date(installation.installationDate), 'MMM d, yyyy')
                  : 'N/A'}
              </Text>
            </View>
            
            <View style={styles.detailItemFull}>
              <Text style={[styles.detailLabel, { color: theme.colors.text }]}>Address</Text>
              <Text style={[styles.detailValue, { color: theme.colors.text }]}>{installation.address}</Text>
            </View>
            
            {installation.notes && (
              <View style={styles.detailItemFull}>
                <Text style={[styles.detailLabel, { color: theme.colors.text }]}>Notes</Text>
                <Text style={[styles.detailValue, { color: theme.colors.text }]}>{installation.notes}</Text>
              </View>
            )}
          </View>
        </Card.Content>
      </Card>
    );
  };

  const renderLocationMap = () => {
    if (!installation?.location?.coordinates) return null;
    
    const [longitude, latitude] = installation.location.coordinates;
    
    return (
      <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
        <Card.Content>
          <View style={styles.sectionHeader}>
            <Title style={[styles.sectionTitle, { color: theme.colors.primary }]}>
              Location
            </Title>
            <Button 
              mode="text" 
              onPress={handleOpenMaps}
              icon="map"
              labelStyle={{ fontSize: 12 }}
            >
              Open in Maps
            </Button>
          </View>
          
          <Divider style={styles.divider} />
          
          <View style={styles.mapContainer}>
            <MapView
              style={styles.map}
              region={region}
              scrollEnabled={false}
              zoomEnabled={false}
              pitchEnabled={false}
              rotateEnabled={false}
            >
              <Marker
                coordinate={{
                  latitude,
                  longitude,
                }}
                title={installation.name}
                description={installation.address}
              >
                <View style={styles.markerContainer}>
                  <MaterialCommunityIcons 
                    name="solar-panel" 
                    size={30} 
                    color={theme.colors.primary} 
                  />
                </View>
              </Marker>
            </MapView>
            
            <View style={styles.mapFooter}>
              <Text style={[styles.mapAddress, { color: theme.colors.text }]} numberOfLines={2}>
                {installation.address}
              </Text>
              <IconButton
                icon="directions"
                size={24}
                onPress={handleOpenMaps}
                color={theme.colors.primary}
                style={styles.directionsButton}
              />
            </View>
          </View>
        </Card.Content>
      </Card>
    );
  };

  const renderDocuments = () => {
    if (!installation?.documents || installation.documents.length === 0) return null;
    
    return (
      <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
        <Card.Content>
          <Title style={[styles.sectionTitle, { color: theme.colors.primary }]}>
            Documents
          </Title>
          
          <Divider style={styles.divider} />
          
          {installation.documents.map((doc, index) => (
            <TouchableOpacity 
              key={index} 
              style={[styles.documentItem, { borderBottomColor: theme.colors.border }]}
              onPress={() => Linking.openURL(doc.url).catch(err => {
                console.error('Error opening document:', err);
                showSnackbar('Could not open document');
              })}
            >
              <MaterialCommunityIcons 
                name="file-document" 
                size={24} 
                color={theme.colors.primary} 
                style={styles.documentIcon} 
              />
              <View style={styles.documentInfo}>
                <Text style={[styles.documentName, { color: theme.colors.text }]}>
                  {doc.name || `Document ${index + 1}`}
                </Text>
                <Text style={styles.documentType}>
                  {doc.type || 'PDF'} • {doc.size || 'N/A'}
                </Text>
              </View>
              <MaterialCommunityIcons 
                name="download" 
                size={24} 
                color={theme.colors.primary} 
              />
            </TouchableOpacity>
          ))}
        </Card.Content>
      </Card>
    );
  };

  if (loading && !installation) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (!installation) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: theme.colors.background }]}>
        <MaterialCommunityIcons 
          name="alert-circle-outline" 
          size={48} 
          color={theme.colors.primary} 
        />
        <Text style={[styles.emptyText, { color: theme.colors.text }]}>
          Installation not found
        </Text>
        <Button 
          mode="contained" 
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          Go Back
        </Button>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView>
        {/* Header with back button and title */}
        <View style={[styles.header, { backgroundColor: theme.colors.primary }]}>
          <IconButton
            icon="arrow-left"
            color="#fff"
            size={24}
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          />
          <Text style={styles.headerTitle} numberOfLines={1}>
            {installation.name}
          </Text>
          <Menu
            visible={menuVisible}
            onDismiss={() => setMenuVisible(false)}
            anchor={
              <IconButton
                icon="dots-vertical"
                color="#fff"
                size={24}
                onPress={() => setMenuVisible(true)}
                style={styles.menuButton}
              />
            }
          >
            <Menu.Item 
              onPress={() => {
                setMenuVisible(false);
                handleEdit();
              }} 
              title="Edit Installation"
              leadingIcon="pencil"
            />
            <Menu.Item 
              onPress={() => {
                setMenuVisible(false);
                handleShare();
              }} 
              title="Share"
              leadingIcon="share-variant"
            />
            <Divider />
            <Menu.Item 
              onPress={() => {
                setMenuVisible(false);
                setDeleteDialogVisible(true);
              }} 
              title="Delete"
              leadingIcon="delete"
              titleStyle={{ color: '#F44336' }}
            />
          </Menu>
        </View>
        
        <View style={styles.content}>
          {/* Image Gallery */}
          {renderImageGallery()}
          
          {/* Verification Status */}
          {renderVerificationStatus()}
          
          {/* Installation Details */}
          {renderInstallationDetails()}
          
          {/* Location Map */}
          {renderLocationMap()}
          
          {/* Documents */}
          {renderDocuments()}
          
          <View style={styles.footer} />
        </View>
      </ScrollView>
      
      {/* Action Buttons */}
      <View style={[styles.actionButtons, { backgroundColor: theme.colors.surface }]}>
        <Button 
          mode="outlined" 
          onPress={() => navigation.navigate('Verification', { installationId: id })}
          style={[styles.actionButton, { borderColor: theme.colors.primary }]}
          icon="camera"
          labelStyle={{ color: theme.colors.primary }}
        >
          Verify
        </Button>
        <Button 
          mode="contained" 
          onPress={handleEdit}
          style={[styles.actionButton, { backgroundColor: theme.colors.primary }]}
          icon="pencil"
        >
          Edit
        </Button>
      </View>
      
      {/* Delete Confirmation Dialog */}
      <Portal>
        <Dialog 
          visible={deleteDialogVisible} 
          onDismiss={() => setDeleteDialogVisible(false)}
          style={styles.dialog}
        >
          <Dialog.Title>Delete Installation</Dialog.Title>
          <Dialog.Content>
            <Text>Are you sure you want to delete this installation? This action cannot be undone.</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDeleteDialogVisible(false)}>Cancel</Button>
            <Button 
              onPress={handleDelete} 
              textColor="#F44336"
              loading={loading}
              disabled={loading}
            >
              Delete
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyText: {
    fontSize: 18,
    marginTop: 16,
    marginBottom: 24,
    textAlign: 'center',
  },
  backButton: {
    marginTop: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 40 : 16,
    paddingBottom: 16,
    elevation: 4,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 8,
  },
  content: {
    padding: 16,
    paddingBottom: 100,
  },
  card: {
    marginBottom: 16,
    borderRadius: 12,
    elevation: 2,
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
  statusChip: {
    height: 28,
    borderRadius: 14,
  },
  divider: {
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoIcon: {
    marginRight: 12,
    width: 24,
    textAlign: 'center',
  },
  infoLabel: {
    fontSize: 12,
    color: '#757575',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
  },
  notesContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.04)',
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
  },
  notesLabel: {
    fontWeight: '600',
    marginBottom: 4,
  },
  notesText: {
    fontSize: 14,
    lineHeight: 20,
  },
  verifyButton: {
    marginTop: 16,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -8,
  },
  detailItem: {
    width: '50%',
    padding: 8,
  },
  detailItemFull: {
    width: '100%',
    padding: 8,
  },
  detailLabel: {
    fontSize: 12,
    color: '#757575',
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 14,
  },
  mapContainer: {
    height: 200,
    borderRadius: 8,
    overflow: 'hidden',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  markerContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  mapFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 12,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
  },
  mapAddress: {
    flex: 1,
    fontSize: 14,
    marginRight: 8,
  },
  directionsButton: {
    margin: 0,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  documentIcon: {
    marginRight: 12,
  },
  documentInfo: {
    flex: 1,
    marginRight: 8,
  },
  documentName: {
    fontSize: 14,
    marginBottom: 2,
  },
  documentType: {
    fontSize: 12,
    color: '#757575',
  },
  emptyGallery: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    marginBottom: 16,
  },
  emptyGalleryText: {
    marginTop: 8,
    marginBottom: 16,
    fontSize: 16,
    color: '#757575',
  },
  addPhotoButton: {
    borderRadius: 8,
  },
  galleryContainer: {
    marginBottom: 16,
  },
  mainImageContainer: {
    height: 240,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 8,
    position: 'relative',
  },
  imageWrapper: {
    flex: 1,
  },
  mainImage: {
    width: '100%',
    height: '100%',
  },
  navButtonLeft: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 50,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  navButtonRight: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 50,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  imageCountContainer: {
    position: 'absolute',
    bottom: 12,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  imageCountText: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    color: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 12,
    fontWeight: '600',
  },
  thumbnailContainer: {
    paddingVertical: 8,
  },
  thumbnailWrapper: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 8,
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  selectedThumbnail: {
    borderColor: '#2196F3',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  imageActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  imageActionButton: {
    width: '48%',
  },
  actionButtons: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.12)',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
    borderRadius: 8,
  },
  dialog: {
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  snackbar: {
    marginBottom: 80,
  },
  footer: {
    height: 80,
  },
});

export default InstallationDetailScreen;
