import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Text, TextInput, Button, useTheme, HelperText } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { forgotPassword, clearErrors } from '../../store/actions/authActions';
import { colors } from '../../theme';

const ForgotPasswordScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  
  const theme = useTheme();
  const dispatch = useDispatch();
  const { loading, message, error } = useSelector(state => state.auth);
  const { isConnected } = useSelector(state => state.network);

  const validateForm = () => {
    const newErrors = {};
    
    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      dispatch(forgotPassword(email))
        .then(() => {
          setIsSubmitted(true);
        });
    }
  };

  const handleBackToLogin = () => {
    dispatch(clearErrors());
    navigation.navigate('Login');
  };

  if (isSubmitted) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.content}>
          <View style={styles.iconContainer}>
            <Text style={[styles.icon, { color: theme.colors.primary }]}>✓</Text>
          </View>
          
          <Text style={[styles.title, { color: theme.colors.primary }]}>
            Check Your Email
          </Text>
          
          <Text style={styles.instructionText}>
            We've sent a password reset link to {email}. Please check your email and follow the instructions to reset your password.
          </Text>
          
          <Text style={styles.noteText}>
            If you don't see the email, check your spam folder or resend the link.
          </Text>
          
          <Button
            mode="contained"
            onPress={handleBackToLogin}
            style={[styles.button, { marginTop: 32 }]}
            labelStyle={styles.buttonLabel}
          >
            Back to Login
          </Button>
          
          <TouchableOpacity 
            style={styles.resendLink}
            onPress={handleSubmit}
            disabled={loading}
          >
            <Text style={[styles.link, { color: theme.colors.primary }]}>
              Resend Reset Link
            </Text>
          </TouchableOpacity>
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
              Forgot Password
            </Text>
            <Text style={styles.subtitle}>
              Enter your email address and we'll send you a link to reset your password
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
                label="Email Address"
                value={email}
                onChangeText={setEmail}
                mode="outlined"
                autoCapitalize="none"
                keyboardType="email-address"
                autoCompleteType="email"
                style={styles.input}
                error={!!errors.email}
                left={<TextInput.Icon name="email" />}
              />
              {errors.email && (
                <HelperText type="error" visible={!!errors.email}>
                  {errors.email}
                </HelperText>
              )}
            </View>
            
            <Button
              mode="contained"
              onPress={handleSubmit}
              loading={loading}
              disabled={!isConnected || loading}
              style={styles.button}
              labelStyle={styles.buttonLabel}
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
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
  noteText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
    marginBottom: 8,
  },
  resendLink: {
    alignSelf: 'center',
    marginTop: 16,
  },
});

export default ForgotPasswordScreen;
