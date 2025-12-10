import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, TextInput } from 'react-native';
import { Text, Card, Searchbar, Menu, Button, useTheme, Chip, FAB } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { getInstallations } from '../../store/actions/installationActions';
import { showLoading, hideLoading } from '../../store/actions/uiActions';
import { format } from 'date-fns';
import { useFocusEffect } from '@react-navigation/native';

const InstallationListScreen = ({ navigation }) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const { installations, loading } = useSelector(state => state.installations);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredInstallations, setFilteredInstallations] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [menuVisible, setMenuVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Load installations on focus
  useFocusEffect(
    useCallback(() => {
      loadInstallations();
      return () => {};
    }, [])
  );

  // Filter and sort installations when search query, status filter, or sort changes
  useEffect(() => {
    let result = [...installations];
    
    // Apply status filter
    if (statusFilter !== 'all') {
      result = result.filter(install => install.status === statusFilter);
    }
    
    // Apply search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(install => 
        install.name.toLowerCase().includes(query) ||
        install.address.toLowerCase().includes(query) ||
        install.id?.toLowerCase().includes(query)
      );
    }
    
    // Apply sorting
    result.sort((a, b) => {
      if (sortBy === 'recent') {
        return new Date(b.updatedAt) - new Date(a.updatedAt);
      } else if (sortBy === 'name') {
        return a.name.localeCompare(b.name);
      } else if (sortBy === 'date') {
        return new Date(a.installationDate) - new Date(b.installationDate);
      }
      return 0;
    });
    
    setFilteredInstallations(result);
  }, [installations, searchQuery, statusFilter, sortBy]);

  const loadInstallations = async () => {
    try {
      setRefreshing(true);
      await dispatch(getInstallations());
    } catch (error) {
      console.error('Error loading installations:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    loadInstallations();
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  const getStatusColor = (status) => {
    switch (status) {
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

  const renderInstallationItem = ({ item }) => (
    <Card 
      style={[styles.installationCard, { backgroundColor: theme.colors.surface }]}
      onPress={() => navigation.navigate('InstallationDetail', { id: item._id })}
    >
      <Card.Content>
        <View style={styles.installationHeader}>
          <Text style={[styles.installationName, { color: theme.colors.primary }]}>{item.name}</Text>
          <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(item.status)}20` }]}>
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
              {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
            </Text>
          </View>
        </View>
        
        <View style={styles.installationInfo}>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="map-marker" size={16} color="#757575" style={styles.icon} />
            <Text style={[styles.infoText, { color: theme.colors.text }]} numberOfLines={1}>
              {item.address}
            </Text>
          </View>
          
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="calendar" size={16} color="#757575" style={styles.icon} />
            <Text style={[styles.infoText, { color: theme.colors.text }]}>
              Installed: {format(new Date(item.installationDate), 'MMM d, yyyy')}
            </Text>
          </View>
          
          {item.capacity && (
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="solar-power" size={16} color="#757575" style={styles.icon} />
              <Text style={[styles.infoText, { color: theme.colors.text }]}>
                {item.capacity} kW
              </Text>
            </View>
          )}
        </View>
        
        <View style={styles.installationFooter}>
          <Text style={styles.updatedText}>
            Updated: {format(new Date(item.updatedAt), 'MMM d, yyyy')}
          </Text>
          
          <View style={styles.actions}>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => navigation.navigate('EditInstallation', { id: item._id })}
            >
              <MaterialCommunityIcons name="pencil" size={20} color={theme.colors.primary} />
            </TouchableOpacity>
            
            {item.status !== 'verified' && (
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => navigation.navigate('Verification', { installationId: item._id })}
              >
                <MaterialCommunityIcons name="camera" size={20} color={theme.colors.primary} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Card.Content>
    </Card>
  );

  const renderEmptyState = () => (
    <View style={[styles.emptyState, { backgroundColor: theme.colors.background }]}>
      <MaterialCommunityIcons 
        name="solar-panel" 
        size={60} 
        color={theme.colors.primary} 
        style={styles.emptyStateIcon}
      />
      <Text style={[styles.emptyStateTitle, { color: theme.colors.text }]}>
        No Installations Found
      </Text>
      <Text style={[styles.emptyStateText, { color: theme.colors.text }]}>
        {statusFilter !== 'all' || searchQuery 
          ? 'Try adjusting your filters or search query.' 
          : 'Add your first installation to get started.'}
      </Text>
      
      {(statusFilter !== 'all' || searchQuery) ? (
        <Button 
          mode="outlined" 
          onPress={() => {
            setStatusFilter('all');
            setSearchQuery('');
          }}
          style={styles.emptyStateButton}
        >
          Clear Filters
        </Button>
      ) : (
        <Button 
          mode="contained" 
          onPress={() => navigation.navigate('AddInstallation')}
          style={styles.emptyStateButton}
          labelStyle={styles.emptyStateButtonLabel}
        >
          Add Installation
        </Button>
      )}
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Search and Filter Bar */}
      <View style={[styles.searchContainer, { backgroundColor: theme.colors.surface }]}>
        <Searchbar
          placeholder="Search installations..."
          onChangeText={handleSearch}
          value={searchQuery}
          style={[styles.searchBar, { backgroundColor: theme.colors.background }]}
          placeholderTextColor={theme.colors.placeholder}
          iconColor={theme.colors.primary}
          inputStyle={{ color: theme.colors.text }}
        />
        
        <View style={styles.filterRow}>
          <View style={styles.chipContainer}>
            {['all', 'pending', 'verified', 'rejected'].map((status) => (
              <Chip
                key={status}
                selected={statusFilter === status}
                onPress={() => setStatusFilter(status)}
                style={[
                  styles.chip,
                  statusFilter === status && { backgroundColor: theme.colors.primary }
                ]}
                textStyle={[
                  styles.chipText,
                  statusFilter === status && { color: '#fff' }
                ]}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </Chip>
            ))}
          </View>
          
          <Menu
            visible={menuVisible}
            onDismiss={() => setMenuVisible(false)}
            anchor={
              <Button 
                mode="outlined" 
                onPress={() => setMenuVisible(true)}
                style={styles.sortButton}
                icon="sort"
                contentStyle={{ flexDirection: 'row-reverse' }}
                labelStyle={{ marginLeft: 8 }}
              >
                {sortBy === 'recent' ? 'Recent' : sortBy === 'name' ? 'Name' : 'Date'}
              </Button>
            }
          >
            <Menu.Item 
              onPress={() => {
                setSortBy('recent');
                setMenuVisible(false);
              }} 
              title="Most Recent"
              titleStyle={sortBy === 'recent' ? { color: theme.colors.primary } : {}}
            />
            <Menu.Item 
              onPress={() => {
                setSortBy('name');
                setMenuVisible(false);
              }} 
              title="Name (A-Z)"
              titleStyle={sortBy === 'name' ? { color: theme.colors.primary } : {}}
            />
            <Menu.Item 
              onPress={() => {
                setSortBy('date');
                setMenuVisible(false);
              }} 
              title="Installation Date"
              titleStyle={sortBy === 'date' ? { color: theme.colors.primary } : {}}
            />
          </Menu>
        </View>
      </View>
      
      {/* Installations List */}
      {filteredInstallations.length > 0 ? (
        <FlatList
          data={filteredInstallations}
          renderItem={renderInstallationItem}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[theme.colors.primary]}
              tintColor={theme.colors.primary}
            />
          }
          ListFooterComponent={<View style={styles.listFooter} />}
        />
      ) : (
        renderEmptyState()
      )}
      
      {/* Add FAB */}
      <FAB
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        icon="plus"
        onPress={() => navigation.navigate('AddInstallation')}
        color="#fff"
      />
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
  searchContainer: {
    padding: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.12)',
  },
  searchBar: {
    elevation: 2,
    marginBottom: 12,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    flex: 1,
    marginRight: 8,
  },
  chip: {
    marginRight: 8,
    marginBottom: 8,
    height: 32,
  },
  chipText: {
    fontSize: 12,
  },
  sortButton: {
    height: 32,
    justifyContent: 'center',
  },
  listContent: {
    padding: 16,
    paddingBottom: 80,
  },
  installationCard: {
    marginBottom: 16,
    borderRadius: 12,
    elevation: 2,
  },
  installationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  installationName: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    marginRight: 12,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  installationInfo: {
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  icon: {
    marginRight: 8,
    width: 20,
    textAlign: 'center',
  },
  infoText: {
    flex: 1,
    fontSize: 14,
  },
  installationFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.08)',
    paddingTop: 12,
    marginTop: 8,
  },
  updatedText: {
    fontSize: 12,
    color: '#757575',
  },
  actions: {
    flexDirection: 'row',
  },
  actionButton: {
    marginLeft: 12,
    padding: 4,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyStateIcon: {
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
    color: '#757575',
  },
  emptyStateButton: {
    width: '100%',
    maxWidth: 200,
  },
  emptyStateButtonLabel: {
    paddingVertical: 6,
  },
  listFooter: {
    height: 24,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
});

export default InstallationListScreen;
