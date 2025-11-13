import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Platform, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native'; // Import useNavigation
import { authService } from '../services/authService'; // Import authService
import { getSupabaseClient } from '../services/supabaseClient'; // Import getSupabaseClient

const LoginScreen: React.FC = () => {
  const navigation = useNavigation(); // Initialize navigation hook
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Removed useEffect as App.tsx now handles global session management and initial navigation.
  // useEffect(() => {
  //   (async () => {
  //     const session = await authService.getSession();
  //     if (session) {
  //       const { user } = session;
  //       if (user) {
  //         // @ts-ignore
  //         const role = user?.user_metadata?.role || user?.role;
  //         if (role === 'admin') {
  //           // @ts-ignore
  //           navigation.replace('Admin');
  //         } else if (role === 'student') {
  //           // @ts-ignore
  //           navigation.replace('HomeTabs');
  //         }
  //       }
  //     }
  //   })();
  // }, []);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter both email and password');
      return;
    }

    setLoading(true);
    const result = await authService.signInWithPassword(email.trim(), password);
    setLoading(false);

    if (!result.success) {
      Alert.alert('Login Failed', result.error || 'Unknown error');
      return;
    }

    if (result.session && result.session.user) {
      const { user } = result.session;
      // @ts-ignore
      const role = user?.user_metadata?.role || user?.role;

      if (role === 'admin') {
        // @ts-ignore
        // navigation.replace('Admin'); // App.tsx now handles navigation
      } else if (role === 'student') {
        // @ts-ignore
        // navigation.replace('HomeTabs'); // App.tsx now handles navigation
      } else {
        Alert.alert('Login Failed', 'User role not recognized. Please contact support.');
        await authService.signOut(); // Log out unrecognized roles
      }
    } else {
      Alert.alert('Login Failed', 'No user session found after login.');
    }
  };

  return (
    <View style={styles.container}>
      {/* Custom Header */}
      <LinearGradient colors={['#4A90E2', '#357ABD']} style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Campus Navigation</Text>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeTitle}>Welcome Back</Text>
          <Text style={styles.welcomeSubtitle}>Sign in to access campus navigation</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Login</Text>
          
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Email</Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.inputIcon}>👤</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor="#999"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address" // Add email keyboard type
                autoCorrect={false}
              />
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Password</Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.inputIcon}>🔒</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter password"
                placeholderTextColor="#999"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          </View>

          <TouchableOpacity style={styles.loginButton} onPress={handleLogin} disabled={loading}>
            <LinearGradient colors={['#4A90E2', '#357ABD']} style={styles.loginButtonGradient}>
              <Text style={styles.loginButtonText}>{loading ? 'Signing in...' : 'Sign In'}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    paddingBottom: 15,
    paddingHorizontal: 15,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  content: { flex: 1, paddingHorizontal: 15 },
  welcomeSection: { paddingTop: 20, paddingBottom: 10 },
  welcomeTitle: { fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  welcomeSubtitle: { fontSize: 16, color: '#666' },
  card: { 
    backgroundColor: 'white', 
    marginVertical: 15, 
    padding: 20, 
    borderRadius: 16, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 8, 
    elevation: 4 
  },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 20 },
  inputContainer: { marginBottom: 20 },
  inputLabel: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 8 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  inputIcon: {
    marginRight: 10,
    fontSize: 16,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  loginButton: {
    marginTop: 10,
    borderRadius: 12,
    overflow: 'hidden',
  },
  loginButtonGradient: {
    paddingVertical: 15,
    alignItems: 'center',
  },
  loginButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
  helpCard: { 
    backgroundColor: '#f8f9fa', 
    marginVertical: 15, 
    padding: 20, 
    borderRadius: 16, 
    borderWidth: 1, 
    borderColor: '#e9ecef' 
  },
  helpTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 12 },
  helpItem: { 
    marginBottom: 8 
  },
  helpLabel: { fontSize: 14, fontWeight: '600', color: '#666', marginBottom: 2 },
  helpValue: { fontSize: 14, color: '#4A90E2' }
});

export default LoginScreen;
