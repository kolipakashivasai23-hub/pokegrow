import React from 'react';
import { Image, ActivityIndicator, View } from 'react-native';

export default function PokemonSprite({ pokemonId, size = 80, style }) {
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);
  const uri = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemonId}.png`;
  const fallback = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemonId}.png`;

  return (
    <View style={[{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }, style]}>
      {loading && <ActivityIndicator size="small" color="#ffcb05" style={{ position: 'absolute' }} />}
      <Image
        source={{ uri: error ? fallback : uri }}
        style={[{ width: size, height: size }, style, { opacity: loading ? 0 : (style?.opacity ?? 1) }]}
        resizeMode="contain"
        onLoadEnd={() => setLoading(false)}
        onError={() => { setError(true); setLoading(false); }}
      />
    </View>
  );
}
