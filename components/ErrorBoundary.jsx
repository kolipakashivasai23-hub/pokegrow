import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <Text style={styles.title}>⚠️ POKÉGROW ENCOUNTERED AN ERROR</Text>
          <Text style={styles.subtitle}>An unexpected crash was captured by the ErrorBoundary layer:</Text>
          
          <ScrollView style={styles.errorScroll}>
            <Text style={styles.errorText}>
              {this.state.error && this.state.error.toString()}
            </Text>
            <Text style={styles.stackText}>
              {this.state.errorInfo && this.state.errorInfo.componentStack}
            </Text>
          </ScrollView>
          
          <TouchableOpacity 
            style={styles.retryBtn} 
            onPress={() => this.setState({ hasError: false, error: null, errorInfo: null })}
            activeOpacity={0.8}
          >
            <Text style={styles.retryText}>RETRY ✓</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050508',
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    color: '#ef4444',
    fontSize: 16,
    fontFamily: 'Nunito_900Black',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    color: '#6b7280',
    fontSize: 12.5,
    fontFamily: 'Nunito_700Bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  errorScroll: {
    width: '100%',
    maxHeight: 300,
    backgroundColor: '#0c0c14',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.04)',
    marginBottom: 20,
  },
  errorText: {
    color: '#f97316',
    fontFamily: 'monospace',
    fontSize: 12,
    marginBottom: 12,
  },
  stackText: {
    color: '#9ca3af',
    fontFamily: 'monospace',
    fontSize: 10,
  },
  retryBtn: {
    backgroundColor: '#e5b73b',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  retryText: {
    color: '#000',
    fontFamily: 'Nunito_900Black',
    fontSize: 13,
  },
});
