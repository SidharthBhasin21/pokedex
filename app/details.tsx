import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Image, Platform, ScrollView, StyleSheet, Text, View } from "react-native";

interface PokemonDetails {
    id: number;
    name: string;
    image: string;
    types: { slot: number; type: { name: string } }[];
    height: number;
    weight: number;
    abilities: { ability: { name: string } }[];
    stats: { base_stat: number; stat: { name: string } }[];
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
    fairy: "#EE99AC",
    fighting: "#C03028",
    psychic: "#F85888",
    rock: "#B8A038",
    ghost: "#705898",
    ice: "#98D8D8",
    dragon: "#7038F8",
    steel: "#B8B8D0",
    dark: "#705848",
};

const STAT_LABELS: { [key: string]: string } = {
    hp: "HP",
    attack: "ATK",
    defense: "DEF",
    "special-attack": "Sp.ATK",
    "special-defense": "Sp.DEF",
    speed: "SPD",
};

function getStatColor(value: number): string {
    if (value >= 90) return "#22C55E";
    if (value >= 50) return "#F59E0B";
    return "#EF4444";
}

export default function Details() {
    const { name } = useLocalSearchParams<{ name?: string | string[] }>();
    const pokemonName = Array.isArray(name) ? name[0] : name;

    const [pokemon, setPokemon] = useState<PokemonDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchPokemonDetails() {
            if (!pokemonName) {
                setError("No Pokemon name provided.");
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError(null);

                const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonName.toLowerCase()}`);
                if (!response.ok) {
                    throw new Error("Pokemon not found.");
                }

                const details = await response.json();
                setPokemon({
                    id: details.id,
                    name: details.name,
                    image: details.sprites.other["official-artwork"].front_default ?? details.sprites.front_default,
                    types: details.types,
                    height: details.height,
                    weight: details.weight,
                    abilities: details.abilities,
                    stats: details.stats,
                });
            } catch (fetchError) {
                setError(fetchError instanceof Error ? fetchError.message : "Failed to load Pokemon details.");
            } finally {
                setLoading(false);
            }
        }

        fetchPokemonDetails();
    }, [pokemonName]);

    const heroColor = useMemo(() => {
        if (!pokemon) {
            return "#ECECEC";
        }
        const firstType = pokemon.types[0]?.type.name;
        return colorsByType[firstType] ?? "#A8A8A8";
    }, [pokemon]);

    if (loading) {
        return (
            <View style={styles.centeredState}>
                <ActivityIndicator size="large" color="#2B2B2B" />
                <Text style={styles.stateText}>Loading Pokemon details...</Text>
            </View>
        );
    }

    if (error || !pokemon) {
        return (
            <View style={styles.centeredState}>
                <Text style={styles.errorText}>{error ?? "Could not load Pokemon details."}</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.container}>
            {/* Full-bleed hero */}
            <View style={[styles.hero, { backgroundColor: heroColor }]}>
                <Text style={styles.dexNumber}>#{String(pokemon.id).padStart(3, "0")}</Text>
                <Image source={{ uri: pokemon.image }} style={styles.heroImage} resizeMode="contain" />
            </View>

            {/* White rounded panel lifting over hero */}
            <View style={styles.panel}>
                <Text style={styles.name}>{pokemon.name}</Text>

                {/* Type badges */}
                <View style={styles.typeRow}>
                    {pokemon.types.map((item) => (
                        <View
                            key={item.type.name}
                            style={[styles.typeBadge, { backgroundColor: colorsByType[item.type.name] ?? "#A8A8A8" }]}
                        >
                            <Text style={styles.typeText}>{item.type.name}</Text>
                        </View>
                    ))}
                </View>

                {/* Horizontal info row */}
                <View style={styles.infoRow}>
                    <View style={styles.infoBox}>
                        <Text style={styles.infoLabel}>Height</Text>
                        <Text style={styles.infoValue}>{(pokemon.height / 10).toFixed(1)} m</Text>
                    </View>
                    <View style={styles.infoSeparator} />
                    <View style={styles.infoBox}>
                        <Text style={styles.infoLabel}>Weight</Text>
                        <Text style={styles.infoValue}>{(pokemon.weight / 10).toFixed(1)} kg</Text>
                    </View>
                </View>

                <View style={styles.abilitiesSection}>
                    <Text style={styles.sectionTitle}>Abilities</Text>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.abilitiesRow}
                    >
                        {pokemon.abilities.map((item) => (
                            <View key={item.ability.name} style={styles.abilityChip}>
                                <Text style={styles.abilityText}>{item.ability.name.replace(/-/g, " ")}</Text>
                            </View>
                        ))}
                    </ScrollView>
                </View>

                {/* Base stats */}
                <Text style={styles.sectionTitle}>Base Stats</Text>
                <View style={styles.statsSection}>
                    {pokemon.stats.map((item) => {
                        const statColor = getStatColor(item.base_stat);
                        const widthPercent = Math.min((item.base_stat / 150) * 100, 100);
                        return (
                            <View key={item.stat.name} style={styles.statRow}>
                                <Text style={styles.statName}>{STAT_LABELS[item.stat.name] ?? item.stat.name}</Text>
                                <Text style={[styles.statValue, { color: statColor }]}>{item.base_stat}</Text>
                                <View style={styles.statTrack}>
                                    <View
                                        style={[styles.statFill, { width: `${widthPercent}%`, backgroundColor: statColor }]}
                                    />
                                </View>
                            </View>
                        );
                    })}
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    scrollView: {
        backgroundColor: "#F5F6F8",
    },
    container: {
        paddingBottom: 40,
    },
    centeredState: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        gap: 12,
        padding: 16,
        backgroundColor: "#F5F6F8",
    },
    stateText: {
        fontSize: 16,
        color: "#3E3E3E",
    },
    errorText: {
        fontSize: 16,
        color: "#B42318",
        textAlign: "center",
        fontWeight: "600",
    },
    hero: {
        paddingTop: 20,
        paddingBottom: 64,
        alignItems: "center",
    },
    heroImage: {
        width: 260,
        height: 260,
    },
    dexNumber: {
        alignSelf: "flex-end",
        marginRight: 20,
        marginBottom: 4,
        fontSize: 18,
        fontWeight: "700",
        color: "rgba(255,255,255,0.65)",
    },
    panel: {
        backgroundColor: "#FFFFFF",
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        marginTop: -36,
        paddingTop: 28,
        paddingHorizontal: 20,
        paddingBottom: 16,
        gap: 16,
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: -4 },
                shadowOpacity: 0.07,
                shadowRadius: 12,
            },
            android: { elevation: 10 },
        }),
    },
    name: {
        fontSize: 32,
        fontWeight: "800",
        textTransform: "capitalize",
        textAlign: "center",
        color: "#111827",
    },
    typeRow: {
        flexDirection: "row",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: 10,
    },
    typeBadge: {
        borderRadius: 999,
        paddingVertical: 7,
        paddingHorizontal: 20,
    },
    typeText: {
        color: "#FFF",
        fontWeight: "700",
        textTransform: "capitalize",
        fontSize: 14,
    },
    infoRow: {
        flexDirection: "row",
        backgroundColor: "#F9FAFB",
        borderRadius: 16,
        paddingVertical: 16,
        paddingHorizontal: 8,
    },
    infoBox: {
        flex: 1,
        alignItems: "center",
        gap: 4,
    },
    infoSeparator: {
        width: 1,
        backgroundColor: "#E5E7EB",
    },
    infoLabel: {
        fontSize: 11,
        color: "#9CA3AF",
        fontWeight: "700",
        textTransform: "uppercase",
        letterSpacing: 0.6,
    },
    infoValue: {
        fontSize: 15,
        fontWeight: "700",
        color: "#1F2937",
        textTransform: "capitalize",
        textAlign: "center",
    },
    abilitiesSection: {
        gap: 10,
    },
    abilitiesRow: {
        flexDirection: "row",
        gap: 10,
        paddingRight: 8,
    },
    abilityChip: {
        backgroundColor: "#F3F4F6",
        borderRadius: 999,
        paddingVertical: 9,
        paddingHorizontal: 14,
    },
    abilityText: {
        fontSize: 14,
        fontWeight: "700",
        color: "#1F2937",
        textTransform: "capitalize",
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: "700",
        color: "#1F2937",
    },
    statsSection: {
        gap: 12,
    },
    statRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    statName: {
        width: 58,
        fontSize: 12,
        fontWeight: "700",
        color: "#6B7280",
        textTransform: "uppercase",
        letterSpacing: 0.4,
    },
    statValue: {
        width: 34,
        fontSize: 14,
        fontWeight: "800",
        textAlign: "right",
    },
    statTrack: {
        width: "100%",
        height: 8,
        borderRadius: 999,
        backgroundColor: "#E5E7EB",
        overflow: "hidden",
    },
    statFill: {
        height: "100%",
        borderRadius: 999,
    },
});