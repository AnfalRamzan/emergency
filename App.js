import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';

export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>🚨 AI Emergency Response System</Text>
      <TouchableOpacity 
        style={styles.button}
        onPress={() => Alert.alert('SOS', 'Emergency triggered!')}
      >
        <Text style={styles.buttonText}>🆘 SOS</Text>
      </TouchableOpacity>
      <Text style={styles.status}>System Ready</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
    color: '#d32f2f',
  },
  button: {
    backgroundColor: '#d32f2f',
    padding: 20,
    borderRadius: 50,
    width: 150,
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 40,
    color: 'white',
  },
  status: {
    marginTop: 30,
    fontSize: 16,
    color: 'green',
  },
});