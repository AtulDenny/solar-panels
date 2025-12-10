import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Text, TextInput, Button, useTheme, HelperText } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { resetPassword, clearErrors } from '../../store/actions/authActions';
import { useRoute } from '@react-navigation/native';
import { colors } from '../../theme';

const ResetPasswordScreen = ({ navigation }) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [secureTextEntry, setSecureTextEntry] = useState(true);
  const [confirmSecureTextEntry, setConfirmSecureTextEntry] = useState(true);
  const [errors, setErrors] = useState({});
  
  const theme = useTheme();
  const dispatch = useDispatch();
  const route = useRoute();
  const { loading, error, message } = useSelector(state => state.auth);
  const { isConnected } = useSelector(state => state.network);

  // Get token and email from route params or query params
  const token = route.params?.token || '';
  const email = route.params?.email || '';

  useEffect(() => {
    // Clear any previous errors when component mounts
    dispatch(clearErrors());
  }, []);

  const validateForm = () => {
    const newErrors = {};
    
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      dispatch(resetPassword({ token, email, password }))
        .then((success) => {
          if (success) {
            // Navigate to login after a short delay to show success message
            setTimeout(() => {
              navigation.navigate('Login', { 
                message: 'Password reset successful. Please login with your new password.' 
              });
            }, 1500);
          }
        });
    }
  };

  const handleBackToLogin = () => {
    dispatch(clearErrors());
    navigation.navigate('Login');
  };

  if (message && message.includes('success')) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.content}>
          <View style={styles.iconContainer}>
            <Text style={[styles.icon, { color: theme.colors.primary }]}>✓</Text>
          </View>
          
          <Text style={[styles.title, { color: theme.colors.primary }]}>
            Password Reset Successful!
          </Text>
          
          <Text style={styles.instructionText}>
            Your password has been successfully reset. You can now login with your new password.
          </Text>
          
          <Button
            mode="contained"
            onPress={handleBackToLogin}
            style={[styles.button, { marginTop: 32 }]}
            labelStyle={styles.buttonLabel}
          >
            Back to Login
          </Button>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.colors.primary }]}>
              Reset Password
            </Text>
            <Text style={styles.subtitle}>
              Please enter your new password below
            </Text>
          </View>

          <View style={styles.formContainer}>
            {error && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}
            
            {message && (
              <View style={styles.successContainer}>
                <Text style={styles.successText}>{message}</Text>
              </View>
            )}
            
            <View style={styles.inputContainer}>
              <TextInput
                label="New Password"
                value={password}
                onChangeText={setPassword}
                mode="outlined"
                secureTextEntry={secureTextEntry}
                style={styles.input}
                error={!!errors.password}
                left={<TextInput.Icon name="lock" />}
                right={
                  <TextInput.Icon 
                    name={secureTextEntry ? 'eye' : 'eye-off'} 
                    onPress={() => setSecureTextEntry(!secureTextEntry)}
                  />
                }
              />
              {errors.password && (
                <HelperText type="error" visible={!!errors.password}>
                  {errors.password}
                </HelperText>
              )}
            </View>
            
            <View style={styles.inputContainer}>
              <TextInput
                label="Confirm New Password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                mode="outlined"
                secureTextEntry={confirmSecureTextEntry}
                style={styles.input}
                error={!!errors.confirmPassword}
                left={<TextInput.Icon name="lock-check" />}
                right={
                  <TextInput.Icon 
                    name={confirmSecureTextEntry ? 'eye' : 'eye-off'} 
                    onPress={() => setConfirmSecureTextEntry(!confirmSecureTextEntry)}
                  />
                }
              />
              {errors.confirmPassword && (
                <HelperText type="error" visible={!!errors.confirmPassword}>
                  {errors.confirmPassword}
                </HelperText>
              )}
            </View>
            
            <View style={styles.passwordRequirements}>
              <Text style={styles.requirementsTitle}>Password must contain:</Text>
              <View style={styles.requirementItem}>
                <Text style={[
                  styles.requirementText,
                  password.length >= 6 && styles.requirementMet
                ]}>
                  • At least 6 characters
                </Text>
              </View>
              <View style={styles.requirementItem}>
                <Text style={[
                  styles.requirementText,
                  /[A-Z]/.test(password) && styles.requirementMet
                ]}>
                  • At least one uppercase letter
                </Text>
              </View>
              <View style={styles.requirementItem}>
                <Text style={[
                  styles.requirementText,
                  /[0-9]/.test(password) && styles.requirementMet
                ]}>
                  • At least one number
                </Text>
              </View>
            </View>
            
            <Button
              mode="contained"
              onPress={handleSubmit}
              loading={loading}
              disabled={!isConnected || loading}
              style={styles.button}
              labelStyle={styles.buttonLabel}
            >
              {loading ? 'Resetting...' : 'Reset Password'}
            </Button>
            
            <TouchableOpacity 
              style={styles.backToLogin}
              onPress={handleBackToLogin}
              disabled={loading}
            >
              <Text style={[styles.link, { color: theme.colors.primary }]}>
                Back to Login
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 24,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    maxWidth: 500,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
  formContainer: {
    width: '100%',
  },
  inputContainer: {
    marginBottom: 16,
  },
  input: {
    backgroundColor: '#fff',
  },
  button: {
    paddingVertical: 8,
    borderRadius: 8,
    marginTop: 8,
  },
  buttonLabel: {
    fontSize: 16,
    paddingVertical: 6,
  },
  backToLogin: {
    alignSelf: 'center',
    marginTop: 24,
  },
  link: {
    fontWeight: 'bold',
    textAlign: 'center',
  },
  errorContainer: {
    backgroundColor: '#FFEBEE',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  successContainer: {
    backgroundColor: '#E8F5E9',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  errorText: {
    color: '#C62828',
    textAlign: 'center',
  },
  successText: {
    color: '#2E7D32',
    textAlign: 'center',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(46, 125, 50, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 24,
  },
  icon: {
    fontSize: 40,
    fontWeight: 'bold',
  },
  instructionText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 24,
  },
  passwordRequirements: {
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
  },
  requirementsTitle: {
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  requirementText: {
    color: '#666',
    fontSize: 14,
  },
  requirementMet: {
    color: '#2E7D32',
    fontWeight: '600',
  },
});

export default ResetPasswordScreen;
