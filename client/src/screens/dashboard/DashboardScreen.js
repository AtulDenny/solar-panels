import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Dimensions } from 'react-native';
import { Text, Card, Title, Paragraph, useTheme, Avatar, ActivityIndicator } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { loadUser } from '../../store/actions/authActions';
import { showLoading, hideLoading, showToast } from '../../store/actions/uiActions';
import { getInstallations } from '../../store/actions/installationActions';
import { colors } from '../../theme';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2 - 8; // Two cards per row with padding and margin

const DashboardScreen = ({ navigation }) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { installations, loading } = useSelector(state => state.installations);
  const [refreshing, setRefreshing] = useState(false);

  // Load data on initial render
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setRefreshing(true);
      await Promise.all([
        dispatch(loadUser()),
        dispatch(getInstallations())
      ]);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      dispatch(showToast('Failed to load dashboard data', 'error'));
    } finally {
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    loadDashboardData();
  };

  const handleCardPress = (screen) => {
    navigation.navigate(screen);
  };

  // Calculate dashboard metrics
  const totalInstallations = installations.length;
  const pendingVerification = installations.filter(i => i.status === 'pending').length;
  const verified = installations.filter(i => i.status === 'verified').length;
  const rejected = installations.filter(i => i.status === 'rejected').length;

  // Quick action cards
  const quickActions = [
    {
      id: 'addInstallation',
      title: 'Add Installation',
      icon: 'plus-circle',
      color: '#4CAF50',
      screen: 'AddInstallation'
    },
    {
      id: 'verify',
      title: 'Verify',
      icon: 'camera',
      color: '#2196F3',
      screen: 'Verification'
    },
    {
      id: 'reports',
      title: 'Reports',
      icon: 'file-chart',
      color: '#FF9800',
      screen: 'Reports'
    },
    {
      id: 'support',
      title: 'Support',
      icon: 'headset',
      color: '#9C27B0',
      screen: 'Support'
    }
  ];

  // Stats cards
  const stats = [
    { id: 'total', label: 'Total Installations', value: totalInstallations, color: '#3F51B5' },
    { id: 'pending', label: 'Pending', value: pendingVerification, color: '#FFC107' },
    { id: 'verified', label: 'Verified', value: verified, color: '#4CAF50' },
    { id: 'rejected', label: 'Rejected', value: rejected, color: '#F44336' },
  ];

  if (loading && !refreshing) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          colors={[theme.colors.primary]}
          tintColor={theme.colors.primary}
        />
      }
    >
      {/* Header with user greeting */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello,</Text>
          <Text style={[styles.userName, { color: theme.colors.primary }]}>
            {user?.name || 'User'}
          </Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
          <Avatar.Text 
            size={50} 
            label={user?.name ? user.name.charAt(0).toUpperCase() : 'U'} 
            style={{ backgroundColor: theme.colors.primary }}
            labelStyle={{ color: '#fff' }}
          />
        </TouchableOpacity>
      </View>

      {/* Stats Overview */}
      <Text style={styles.sectionTitle}>Overview</Text>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.statsContainer}
      >
        {stats.map((stat) => (
          <Card key={stat.id} style={[styles.statCard, { backgroundColor: stat.color }]}>
            <Card.Content style={styles.statCardContent}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </Card.Content>
          </Card>
        ))}
      </ScrollView>

      {/* Quick Actions */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.quickActionsContainer}>
        {quickActions.map((action) => (
          <TouchableOpacity 
            key={action.id}
            style={styles.actionCard}
            onPress={() => handleCardPress(action.screen)}
          >
            <View style={[styles.actionIconContainer, { backgroundColor: `${action.color}20` }]}>
              <MaterialCommunityIcons name={action.icon} size={30} color={action.color} />
            </View>
            <Text style={[styles.actionText, { color: theme.colors.text }]}>{action.title}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Recent Activity */}
      <Text style={styles.sectionTitle}>Recent Activity</Text>
      {installations.length > 0 ? (
        <View style={styles.recentActivity}>
          {installations.slice(0, 3).map((installation) => (
            <Card key={installation._id} style={styles.activityCard}>
              <Card.Content>
                <View style={styles.activityHeader}>
                  <Text style={styles.installationName}>{installation.name}</Text>
                  <View style={[
                    styles.statusBadge, 
                    { 
                      backgroundColor: 
                        installation.status === 'verified' ? '#4CAF50' : 
                        installation.status === 'rejected' ? '#F44336' : '#FFC107',
                      opacity: 0.9
                    }
                  ]}>
                    <Text style={styles.statusText}>
                      {installation.status.charAt(0).toUpperCase() + installation.status.slice(1)}
                    </Text>
                  </View>
                </View>
                <Text style={styles.installationAddress} numberOfLines={1}>
                  {installation.address}
                </Text>
                <Text style={styles.installationDate}>
                  Updated: {new Date(installation.updatedAt).toLocaleDateString()}
                </Text>
              </Card.Content>
            </Card>
          ))}
          {installations.length > 3 && (
            <TouchableOpacity 
              style={styles.viewAllButton}
              onPress={() => navigation.navigate('InstallationList')}
            >
              <Text style={[styles.viewAllText, { color: theme.colors.primary }]}>
                View All Installations
              </Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <Card style={styles.emptyStateCard}>
          <Card.Content style={styles.emptyStateContent}>
            <MaterialCommunityIcons 
              name="solar-panel" 
              size={50} 
              color={theme.colors.primary} 
              style={styles.emptyStateIcon}
            />
            <Text style={[styles.emptyStateText, { color: theme.colors.text }]}>
              No installations found. Add your first installation to get started.
            </Text>
            <Button
              mode="contained"
              onPress={() => navigation.navigate('AddInstallation')}
              style={styles.addButton}
              labelStyle={styles.addButtonLabel}
            >
              Add Installation
            </Button>
          </Card.Content>
        </Card>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 20,
    color: '#666',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: '#333',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingBottom: 8,
    marginBottom: 16,
  },
  statCard: {
    width: 150,
    marginRight: 12,
    borderRadius: 12,
    elevation: 2,
  },
  statCardContent: {
    padding: 16,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  quickActionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  actionCard: {
    width: CARD_WIDTH,
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#fff',
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  actionIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  recentActivity: {
    marginBottom: 24,
  },
  activityCard: {
    marginBottom: 12,
    borderRadius: 12,
    elevation: 2,
  },
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  installationName: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  installationAddress: {
    color: '#666',
    marginBottom: 4,
  },
  installationDate: {
    fontSize: 12,
    color: '#999',
  },
  viewAllButton: {
    padding: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  viewAllText: {
    fontWeight: '600',
  },
  emptyStateCard: {
    marginBottom: 24,
    borderRadius: 12,
    elevation: 2,
  },
  emptyStateContent: {
    alignItems: 'center',
    padding: 24,
  },
  emptyStateIcon: {
    marginBottom: 16,
  },
  emptyStateText: {
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 22,
  },
  addButton: {
    width: '100%',
    borderRadius: 8,
  },
  addButtonLabel: {
    paddingVertical: 6,
  },
});

export default DashboardScreen;
