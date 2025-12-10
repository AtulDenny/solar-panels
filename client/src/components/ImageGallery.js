import React, { useState, useRef } from 'react';
import { 
  View, 
  StyleSheet, 
  Dimensions, 
  TouchableOpacity, 
  Animated, 
  PanResponder,
  Platform,
  SafeAreaView
} from 'react-native';
import { 
  Text, 
  IconButton, 
  useTheme,
  Portal,
  Modal,
  ActivityIndicator
} from 'react-native-paper';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const IMAGE_SIZE = SCREEN_WIDTH - 40;

export default function ImageGallery({ images, visible, onDismiss, initialIndex = 0 }) {
  const theme = useTheme();
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isLoading, setIsLoading] = useState(true);
  const [status, requestPermission] = MediaLibrary.usePermissions();
  
  const scale = useRef(new Animated.Value(1)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  
  const currentImage = images[currentIndex];
  
  // Pan responder for swipe gestures
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        // Reset any existing animations
        translateX.setOffset(0);
        translateY.setOffset(0);
      },
      onPanResponderMove: (_, { dx, dy }) => {
        // Only allow horizontal swiping if not zoomed in
        if (scale._value === 1) {
          translateX.setValue(dx);
          translateY.setValue(dy);
        }
      },
      onPanResponderRelease: (_, { dx, dy, vx }) => {
        if (scale._value > 1) {
          // If zoomed in, allow dragging the image
          translateX.extractOffset();
          translateY.extractOffset();
          return;
        }
        
        // Reset position if not swiped enough
        if (Math.abs(dx) < 100) {
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
          return;
        }
        
        // Swipe left (next image)
        if (dx < -50 && currentIndex < images.length - 1) {
          Animated.timing(translateX, {
            toValue: -SCREEN_WIDTH,
            duration: 200,
            useNativeDriver: true,
          }).start(() => {
            setCurrentIndex(currentIndex + 1);
            translateX.setValue(SCREEN_WIDTH);
            Animated.spring(translateX, {
              toValue: 0,
              useNativeDriver: true,
            }).start();
          });
        } 
        // Swipe right (previous image)
        else if (dx > 50 && currentIndex > 0) {
          Animated.timing(translateX, {
            toValue: SCREEN_WIDTH,
            duration: 200,
            useNativeDriver: true,
          }).start(() => {
            setCurrentIndex(currentIndex - 1);
            translateX.setValue(-SCREEN_WIDTH);
            Animated.spring(translateX, {
              toValue: 0,
              useNativeDriver: true,
            }).start();
          });
        } 
        // Reset position if no navigation occurred
        else {
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;
  
  // Handle zoom in/out
  const handleZoom = () => {
    if (scale._value === 1) {
      // Zoom in
      Animated.spring(scale, {
        toValue: 2,
        useNativeDriver: true,
      }).start();
    } else {
      // Zoom out
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: true,
      }).start(() => {
        // Reset position after zoom out
        translateX.setValue(0);
        translateY.setValue(0);
      });
    }
  };
  
  // Handle double tap for zoom
  const handleDoubleTap = () => {
    handleZoom();
  };
  
  // Handle single tap (for toggling UI)
  const [showUI, setShowUI] = useState(true);
  const lastTap = useRef(null);
  
  const handleSingleTap = () => {
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300;
    
    if (lastTap.current && now - lastTap.current < DOUBLE_TAP_DELAY) {
      // Double tap detected
      handleDoubleTap();
    } else {
      // Single tap - toggle UI
      setShowUI(!showUI);
    }
    
    lastTap.current = now;
  };
  
  // Share image
  const handleShare = async () => {
    try {
      const imageUri = currentImage.uri || currentImage.url;
      await Sharing.shareAsync(imageUri);
    } catch (error) {
      console.error('Error sharing image:', error);
    }
  };
  
  // Save image to gallery
  const handleSave = async () => {
    try {
      // Request permission if not granted
      if (status?.status !== 'granted') {
        const { status: newStatus } = await requestPermission();
        if (newStatus !== 'granted') {
          alert('Permission to access media library is required to save images.');
          return;
        }
      }
      
      const imageUri = currentImage.uri || currentImage.url;
      const fileUri = FileSystem.cacheDirectory + `solar_${Date.now()}.jpg`;
      
      // Download the image first
      const downloadResumable = FileSystem.createDownloadResumable(
        imageUri,
        fileUri
      );
      
      const { uri } = await downloadResumable.downloadAsync();
      
      // Save to media library
      const asset = await MediaLibrary.createAssetAsync(uri);
      await MediaLibrary.createAlbumAsync('SolarVerify', asset, false);
      
      // Show success message
      alert('Image saved to gallery!');
      
    } catch (error) {
      console.error('Error saving image:', error);
      alert('Failed to save image to gallery.');
    }
  };
  
  // Navigate to previous image
  const goToPrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      // Reset scale and position when changing images
      scale.setValue(1);
      translateX.setValue(0);
      translateY.setValue(0);
    }
  };
  
  // Navigate to next image
  const goToNext = () => {
    if (currentIndex < images.length - 1) {
      setCurrentIndex(currentIndex + 1);
      // Reset scale and position when changing images
      scale.setValue(1);
      translateX.setValue(0);
      translateY.setValue(0);
    }
  };
  
  // Handle image load
  const handleImageLoad = () => {
    setIsLoading(false);
  };
  
  // Reset state when modal is closed
  const handleDismiss = () => {
    setCurrentIndex(initialIndex);
    scale.setValue(1);
    translateX.setValue(0);
    translateY.setValue(0);
    setShowUI(true);
    onDismiss();
  };
  
  // Animation for image transition
  const imageStyle = {
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH * (currentImage?.height / currentImage?.width) || SCREEN_WIDTH * 0.75,
    maxHeight: SCREEN_HEIGHT - 180,
    transform: [
      { translateX },
      { translateY },
      { scale },
    ],
  };
  
  return (
    <Portal>
      <Modal 
        visible={visible} 
        onDismiss={handleDismiss}
        contentContainerStyle={styles.modalContainer}
      >
        <SafeAreaView style={styles.safeArea}>
          {/* Header */}
          {showUI && (
            <Animated.View 
              style={[
                styles.header,
                { 
                  backgroundColor: 'rgba(0, 0, 0, 0.7)',
                  opacity: showUI ? 1 : 0,
                }
              ]}
            >
              <IconButton
                icon="close"
                color="#fff"
                size={28}
                onPress={handleDismiss}
                style={styles.closeButton}
              />
              <Text style={styles.headerText}>
                {currentIndex + 1} / {images.length}
              </Text>
              <View style={styles.headerActions}>
                <IconButton
                  icon="download"
                  color="#fff"
                  size={24}
                  onPress={handleSave}
                  style={styles.actionButton}
                />
                <IconButton
                  icon="share-variant"
                  color="#fff"
                  size={24}
                  onPress={handleShare}
                  style={styles.actionButton}
                />
              </View>
            </Animated.View>
          )}
          
          {/* Image Container */}
          <View 
            style={styles.imageContainer}
            {...panResponder.panHandlers}
          >
            <TouchableOpacity 
              style={styles.touchableArea}
              activeOpacity={1}
              onPress={handleSingleTap}
              delayLongPress={300}
            >
              {isLoading && (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color={theme.colors.primary} />
                </View>
              )}
              
              <Animated.Image
                source={{ uri: currentImage?.uri || currentImage?.url }}
                style={[styles.image, imageStyle]}
                resizeMode="contain"
                onLoad={handleImageLoad}
                fadeDuration={0}
              />
              
              {/* Navigation Arrows */}
              {images.length > 1 && showUI && (
                <>
                  {currentIndex > 0 && (
                    <TouchableOpacity 
                      style={[styles.navButton, styles.prevButton]}
                      onPress={goToPrevious}
                    >
                      <MaterialIcons name="chevron-left" size={36} color="#fff" />
                    </TouchableOpacity>
                  )}
                  
                  {currentIndex < images.length - 1 && (
                    <TouchableOpacity 
                      style={[styles.navButton, styles.nextButton]}
                      onPress={goToNext}
                    >
                      <MaterialIcons name="chevron-right" size={36} color="#fff" />
                    </TouchableOpacity>
                  )}
                </>
              )}
            </TouchableOpacity>
          </View>
          
          {/* Thumbnails */}
          {images.length > 1 && showUI && (
            <Animated.View 
              style={[
                styles.thumbnailsContainer,
                { 
                  backgroundColor: 'rgba(0, 0, 0, 0.7)',
                  opacity: showUI ? 1 : 0,
                }
              ]}
            >
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.thumbnailsScroll}
              >
                {images.map((img, index) => (
                  <TouchableOpacity
                    key={img.id || index}
                    onPress={() => {
                      setCurrentIndex(index);
                      // Reset scale and position when changing images via thumbnails
                      scale.setValue(1);
                      translateX.setValue(0);
                      translateY.setValue(0);
                    }}
                    style={[
                      styles.thumbnailWrapper,
                      index === currentIndex && styles.activeThumbnail,
                    ]}
                  >
                    <Animated.Image
                      source={{ uri: img.uri || img.url }}
                      style={styles.thumbnail}
                      resizeMode="cover"
                    />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </Animated.View>
          )}
          
          {/* Zoom Controls */}
          {showUI && (
            <Animated.View 
              style={[
                styles.zoomControls,
                { 
                  backgroundColor: 'rgba(0, 0, 0, 0.7)',
                  opacity: showUI ? 1 : 0,
                }
              ]}
            >
              <IconButton
                icon={scale._value > 1 ? "magnify-minus" : "magnify-plus"}
                color="#fff"
                size={28}
                onPress={handleZoom}
                style={styles.zoomButton}
              />
            </Animated.View>
          )}
        </SafeAreaView>
      </Modal>
    </Portal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    backgroundColor: '#000',
    margin: 0,
    padding: 0,
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingTop: Platform.OS === 'android' ? 16 : 0,
    height: 60,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  closeButton: {
    margin: 0,
  },
  headerText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
  },
  actionButton: {
    margin: 0,
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  touchableArea: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    maxWidth: '100%',
    maxHeight: '100%',
  },
  navButton: {
    position: 'absolute',
    top: '50%',
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 25,
    marginTop: -25,
    zIndex: 10,
  },
  prevButton: {
    left: 10,
  },
  nextButton: {
    right: 10,
  },
  thumbnailsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
  },
  thumbnailsScroll: {
    paddingHorizontal: 10,
  },
  thumbnailWrapper: {
    width: 60,
    height: 60,
    marginRight: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  activeThumbnail: {
    borderColor: '#fff',
    borderWidth: 2,
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  zoomControls: {
    position: 'absolute',
    right: 10,
    top: '50%',
    marginTop: -25,
    borderRadius: 25,
    overflow: 'hidden',
  },
  zoomButton: {
    margin: 0,
  },
});
