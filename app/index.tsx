import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

interface Pokemon {
  name: string;
  image: string;
  imageBack: string;
  types: PokemonType[];
}

interface PokemonApiResponse {
  name: string;
  sprites: {
    front_default: string | null;
    back_default: string | null;
  };
  types: PokemonType[];
}

interface PokemonType {
  slot: number;
  type: {
    name: string;
    url: string;
  };
}

const colorsByType: { [key: string]: string } = {
  grass: "#78C850",
  fire: "#F08030",
  water: "#6890F0",
  bug: "#A8B820",
  normal: "#A8A878",
  flying: "#A890F0",
  poison: "#A040A0",
  electric: "#F8D030",
  ground: "#E0C068",
};

function mapPokemon(details: PokemonApiResponse): Pokemon {
  return {
    name: details.name,
    image: details.sprites.front_default ?? "",
    imageBack: details.sprites.back_default ?? "",
    types: details.types,
  };
}

export default function Index() {
  const [pokemons, setPokemons] = useState<Pokemon[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    fetchPokemons();
  }, []);

  async function fetchPokemons() {
    try {
      setIsLoading(true);
      setError(null);
      setHasSearched(false);

      const response = await fetch("https://pokeapi.co/api/v2/pokemon?limit=20");
      if (!response.ok) {
        throw new Error("Failed to load Pokemon list.");
      }

      const data = await response.json();
      const detailedPokemons = await Promise.all(
        data.results.map(async (pokemon: { url: string }) => {
          const res = await fetch(pokemon.url);
          if (!res.ok) {
            throw new Error("Failed to load Pokemon details.");
          }

          const details: PokemonApiResponse = await res.json();
          return mapPokemon(details);
        })
      );

      setPokemons(detailedPokemons);
    } catch (fetchError) {
      setError(fetchError instanceof Error ? fetchError.message : "Something went wrong.");
      setPokemons([]);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSearch() {
    const trimmedSearch = search.trim().toLowerCase();

    if (!trimmedSearch) {
      fetchPokemons();
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      setHasSearched(true);

      const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${trimmedSearch}`);
      if (!response.ok) {
        throw new Error("Pokemon not found. Search by exact name or id.");
      }

      const details: PokemonApiResponse = await response.json();
      setPokemons([mapPokemon(details)]);
    } catch (fetchError) {
      setError(fetchError instanceof Error ? fetchError.message : "Search failed.");
      setPokemons([]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.searchCard}>
        <Text style={styles.heading}>Pokedex</Text>
        <Text style={styles.subheading}>Search by Pokemon name or id</Text>

        <View style={styles.searchRow}>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Try pikachu or 25"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            onSubmitEditing={handleSearch}
            style={styles.searchInput}
          />
          <Pressable onPress={handleSearch} style={styles.searchButton} disabled={isLoading}>
            <Text style={styles.searchButtonText}>{isLoading ? "..." : "Search"}</Text>
          </Pressable>
        </View>

        {hasSearched ? (
          <Pressable onPress={() => {
            setSearch("");
            fetchPokemons();
          }} style={styles.resetButton}>
            <Text style={styles.resetButtonText}>Show first 20</Text>
          </Pressable>
        ) : null}
      </View>

      {isLoading ? (
        <View style={styles.stateContainer}>
          <ActivityIndicator size="large" color="#1F2937" />
          <Text style={styles.stateText}>{hasSearched ? "Searching Pokemon..." : "Loading Pokemon..."}</Text>
        </View>
      ) : null}

      {!isLoading && error ? <Text style={styles.errorText}>{error}</Text> : null}

      {!isLoading && !error && pokemons.length === 0 ? (
        <Text style={styles.emptyText}>No Pokemon found.</Text>
      ) : null}

      {pokemons.map((pokemon) => (
        <Link
          href={{
            pathname: `/details`,
            params: { name: pokemon.name }
          }}
          key={pokemon.name}
          style={[
            styles.card,
            { backgroundColor: `${colorsByType[pokemon.types[0]?.type.name] ?? "#A8A8A8"}50` }
          ]}
        >
          <View>
            <Text style={styles.name}>{pokemon.name}</Text>
            <Text style={styles.type}>{pokemon.types[0].type.name}</Text>

            <View style={styles.imageRow}>
              <Image source={{ uri: pokemon.image }} style={styles.image} />
              <Image source={{ uri: pokemon.imageBack }} style={styles.image} />
            </View>
          </View>
        </Link>
      ))}
    </ScrollView>
  );
}


const styles = StyleSheet.create({
  container: {
    gap: 16,
    padding: 16,
    paddingBottom: 32,
    backgroundColor: "#F8FAFC",
  },
  searchCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 18,
    gap: 12,
  },
  heading: {
    fontSize: 30,
    fontWeight: "800",
    color: "#111827",
  },
  subheading: {
    fontSize: 14,
    color: "#6B7280",
  },
  searchRow: {
    flexDirection: "row",
    gap: 10,
  },
  searchInput: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: "#111827",
  },
  searchButton: {
    backgroundColor: "#111827",
    borderRadius: 16,
    paddingHorizontal: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  searchButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  resetButton: {
    alignSelf: "flex-start",
  },
  resetButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#2563EB",
  },
  stateContainer: {
    alignItems: "center",
    gap: 10,
    paddingVertical: 20,
  },
  stateText: {
    fontSize: 15,
    color: "#4B5563",
  },
  errorText: {
    fontSize: 15,
    color: "#B42318",
    fontWeight: "600",
    textAlign: "center",
  },
  emptyText: {
    fontSize: 15,
    color: "#6B7280",
    textAlign: "center",
  },
  card: {
    borderRadius: 20,
    padding: 20,
  },
  name: {
    fontSize: 32,
    fontWeight: "bold",
    textTransform: "capitalize",
    textAlign: "center",
  },
  type: {
    fontSize: 20,
    fontWeight: "bold",
    color: "gray",
    textAlign: "center",
  },
  imageRow: {
    flexDirection: "row",
  },
  image: {
    width: 150,
    height: 150,
  },
});