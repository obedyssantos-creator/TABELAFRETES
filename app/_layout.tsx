import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { ThemeProvider } from '../context/ThemeContext';
import { initDatabase } from '../services/db';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, Text, StyleSheet, Platform } from 'react-native';
import 'react-native-reanimated'; // Importação necessária para web

// Error Boundary Simples para capturar erros de renderização
class ErrorBoundary extends React.Component<{children: React.ReactNode}, {hasError: boolean, error: string}> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: '' };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error: error.toString() };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Ops! Algo deu errado.</Text>
          <Text style={styles.errorText}>{this.state.error}</Text>
          <Text style={styles.errorSub}>Verifique o console para mais detalhes.</Text>
        </View>
      );
    }
    return this.props.children;
  }
}

import React from 'react';

export default function RootLayout() {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const prepare = async () => {
      try {
        // Inicializa o DB (Web ou Native)
        await initDatabase();
        setIsReady(true);
      } catch (e: any) {
        console.error("Erro na inicialização:", e);
        setError(e.message || 'Erro desconhecido ao iniciar.');
      }
    };

    prepare();
  }, []);

  if (!isReady) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0B3D2E" />
        <Text style={styles.loadingText}>
          {error ? `Erro: ${error}` : 'Carregando sistema...'}
        </Text>
      </View>
    );
  }

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <View style={{ flex: 1 }}>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="(tabs)" />
          </Stack>
          <StatusBar style="auto" />
        </View>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F2F0E4',
  },
  loadingText: {
    marginTop: 20,
    fontSize: 16,
    color: '#0B3D2E',
    fontWeight: 'bold',
    paddingHorizontal: 20,
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFF',
  },
  errorTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#EF4444',
    marginBottom: 10,
  },
  errorText: {
    fontSize: 14,
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  errorSub: {
    fontSize: 12,
    color: '#666',
  }
});
