import React from 'react';
import { OpaqueColorValue, StyleProp, TextStyle } from 'react-native';

interface IconSymbolProps {
  name: string;
  size: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
}

export function IconSymbol({ name, size, color, style }: IconSymbolProps) {
  // Placeholder - en una app real usarías react-native-vector-icons
  return null;
}