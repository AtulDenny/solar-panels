import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Text, TextInput, Button, useTheme, HelperText, Checkbox } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { register, clearErrors } from '../../store/actions/authActions';
import { colors } from '../../theme';

const RegisterScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    agreeToTerms: false,
  });
  
  const [errors, setErrors] = useState({});
  const [secureTextEntry, setSecureTextEntry] = useState(true);
  const [confirmSecureTextEntry, setConfirmSecureTextEntry] = useState(true);
  
  const theme = useTheme();
  const dispatch = useDispatch();
  const { loading, error } = useSelector(state => state.auth);
  const { isConnected } = useSelector(state => state.network);

  useEffect(() => {
    // Clear any previous errors when component mounts
    dispatch(clearErrors());
  }, []);

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Full name is required';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^[0-9]{10,15}$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    if (!formData.agreeToTerms) {
      newErrors.agreeToTerms = 'You must agree to the terms and conditions';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (name, value) => {
    setFormData({
      ...formData,
      [name]: value,
    });
    
    // Clear error when user types
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: null,
      });
    }
  };

  const handleSubmit = () => {
    if (validateForm()) {
      const { confirmPassword, agreeToTerms, ...userData } = formData;
      dispatch(register(userData));
    }
  };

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
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.primary }]}>
            Create Account
          </Text>
          <Text style={styles.subtitle}>Join us and start your solar journey</Text>
        </View>

        <View style={styles.formContainer}>
          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}
          
          <View style={styles.inputContainer}>
            <TextInput
              label="Full Name"
              value={formData.name}
              onChangeText={(text) => handleChange('name', text)}
              mode="outlined"
              autoCapitalize="words"
              style={styles.input}
              error={!!errors.name}
              left={<TextInput.Icon name="account" />}
            />
            {errors.name && (
              <HelperText type="error" visible={!!errors.name}>
                {errors.name}
              </HelperText>
            )}
          </View>
          
          <View style={styles.inputContainer}>
            <TextInput
              label="Email"
              value={formData.email}
              onChangeText={(text) => handleChange('email', text.toLowerCase())}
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
          
          <View style={styles.inputContainer}>
            <TextInput
              label="Phone Number"
              value={formData.phone}
              onChangeText={(text) => handleChange('phone', text.replace(/[^0-9]/g, ''))}
              mode="outlined"
              keyboardType="phone-pad"
              style={styles.input}
              error={!!errors.phone}
              left={<TextInput.Icon name="phone" />}
            />
            {errors.phone && (
              <HelperText type="error" visible={!!errors.phone}>
                {errors.phone}
              </HelperText>
            )}
          </View>
          
          <View style={styles.inputContainer}>
            <TextInput
              label="Password"
              value={formData.password}
              onChangeText={(text) => handleChange('password', text)}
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
              label="Confirm Password"
              value={formData.confirmPassword}
              onChangeText={(text) => handleChange('confirmPassword', text)}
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
          
          <View style={styles.checkboxContainer}>
            <Checkbox.Android
              status={formData.agreeToTerms ? 'checked' : 'unchecked'}
              onPress={() => {
                handleChange('agreeToTerms', !formData.agreeToTerms);
              }}
              color={theme.colors.primary}
            />
            <Text style={styles.termsText}>
              I agree to the{' '}
              <Text 
                style={[styles.link, { color: theme.colors.primary }]}
                onPress={() => console.log('Open Terms and Conditions')}
              >
                Terms & Conditions
              </Text>{' '}
              and{' '}
              <Text 
                style={[styles.link, { color: theme.colors.primary }]}
                onPress={() => console.log('Open Privacy Policy')}
              >
                Privacy Policy
              </Text>
            </Text>
          </View>
          {errors.agreeToTerms && (
            <HelperText type="error" style={styles.checkboxError}>
              {errors.agreeToTerms}
            </HelperText>
          )}
          
          <Button
            mode="contained"
            onPress={handleSubmit}
            loading={loading}
            disabled={!isConnected || loading}
            style={[styles.button, { marginTop: 16 }]}
            labelStyle={styles.buttonLabel}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </Button>
          
          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')} disabled={loading}>
              <Text style={[styles.link, { color: theme.colors.primary }]}>
                Sign In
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
  header: {
    marginBottom: 32,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  formContainer: {
    width: '100%',
    maxWidth: 500,
    alignSelf: 'center',
  },
  inputContainer: {
    marginBottom: 8,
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
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 4,
  },
  termsText: {
    flex: 1,
    marginLeft: 8,
    color: '#666',
  },
  checkboxError: {
    marginTop: -4,
    marginBottom: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  footerText: {
    color: '#666',
  },
  link: {
    fontWeight: 'bold',
  },
  errorContainer: {
    backgroundColor: '#FFEBEE',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  errorText: {
    color: '#C62828',
    textAlign: 'center',
  },
});

export default RegisterScreen;
