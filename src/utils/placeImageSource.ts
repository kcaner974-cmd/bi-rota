import type { ImageSourcePropType } from 'react-native';
import type { PlaceImageSource } from '../types';

export function placeImageSource(source: PlaceImageSource): ImageSourcePropType {
  return typeof source === 'string' ? { uri: source } : source;
}
