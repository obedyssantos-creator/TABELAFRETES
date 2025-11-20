import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { useTheme } from '../context/ThemeContext';
import { Eye, EyeOff } from 'lucide-react-native';

export default function LoginScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = () => {
    if (password === 'Docemel@2026') {
      router.replace('/(tabs)/calculator');
    } else {
      Alert.alert('Erro', 'Senha incorreta. Tente novamente.');
    }
  };

  const handleForgotPassword = () => {
    Alert.alert('Recuperação', 'Entre em contato com o administrador do sistema.');
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: colors.primary }]}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.logoContainer}>
          {/* Using a placeholder if local image fails, but structure supports local */}
          <Image 
            source={require('../logo.png')} 
            style={styles.logo} 
            resizeMode="contain"
            defaultSource={{ uri: 'https://img-wrapper.vercel.app/image?url=https://placehold.co/200x100/png' }} 
          />
          <Text style={styles.subtitle}>Logística Inteligente</Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.background }]}>
          <Text style={[styles.title, { color: colors.primary }]}>Bem-vindo</Text>
          
          <View style={styles.inputContainer}>
            <Input
              label="Senha de Acesso"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              placeholder="Digite sua senha"
            />
            <TouchableOpacity 
              style={styles.eyeIcon} 
              onPress={() => setShowPassword(!showPassword)}
            >
              {showPassword ? 
                <EyeOff size={20} color={colors.textSecondary} /> : 
                <Eye size={20} color={colors.textSecondary} />
              }
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={handleForgotPassword} style={styles.forgotButton}>
            <Text style={[styles.forgotText, { color: colors.secondary }]}>Esqueceu a senha?</Text>
          </TouchableOpacity>

          <Button title="ENTRAR" onPress={handleLogin} style={styles.button} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    width: 200,
    height: 100,
    marginBottom: 10,
  },
  subtitle: {
    color: '#F0F4C3',
    fontSize: 18,
    fontWeight: '300',
    letterSpacing: 2,
  },
  card: {
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
  },
  inputContainer: {
    position: 'relative',
  },
  eyeIcon: {
    position: 'absolute',
    right: 12,
    top: 38, // Adjusted for label height
    padding: 4,
  },
  forgotButton: {
    alignSelf: 'flex-end',
    marginBottom: 24,
  },
  forgotText: {
    fontSize: 14,
    fontWeight: '600',
  },
  button: {
    marginTop: 8,
  }
});
