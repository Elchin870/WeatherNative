import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import * as Location from "expo-location";
import React, { useState } from "react";
import { Alert, Button, StyleSheet, Text, TextInput, View } from "react-native";
import { getWeather } from "../../api/weather";

export default function WeatherScreen() {
    const [city, setCity] = useState("");
    const [weather, setWeather] = useState<any>(null);

    const getCoordsByCity = async (city: string) => {
        const res = await axios.get(
            `https://nominatim.openstreetmap.org/search?city=${city}&format=json&limit=1`
        );
        if (res.data.length > 0) {
            return {
                lat: parseFloat(res.data[0].lat),
                lon: parseFloat(res.data[0].lon),
            };
        } else {
            throw new Error("City not found");
        }
    };

    const fetchWeatherByCity = async () => {
        try {
            const coords = await getCoordsByCity(city);
            const data = await getWeather(coords.lat, coords.lon);
            setWeather(data);
            await AsyncStorage.setItem("lastWeather", JSON.stringify(data));
        } catch (err) {
            Alert.alert("Error", "City not found");
            const saved = await AsyncStorage.getItem("lastWeather");
            if (saved) setWeather(JSON.parse(saved));
        }
    };

    const fetchWeatherByLocation = async () => {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
            Alert.alert("Access Denied");
            return;
        }
        let location = await Location.getCurrentPositionAsync({});
        const data = await getWeather(location.coords.latitude, location.coords.longitude);
        setWeather(data);
        await AsyncStorage.setItem("lastWeather", JSON.stringify(data));
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Weather App 🌤️</Text>
            <TextInput
                style={styles.input}
                placeholder="Şəhər daxil et"
                value={city}
                onChangeText={setCity}
            />
            <Button title="Axtar" onPress={fetchWeatherByCity} />
            <Button title="Mənim Yerimdən Götür" onPress={fetchWeatherByLocation} />

            {weather && (
                <View style={styles.result}>
                    <Text>🌡 Temperatur: {weather.temperature} °C</Text>
                    <Text>💨 Külək: {weather.windspeed} km/h</Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, justifyContent: "center" },
    title: { fontSize: 22, textAlign: "center", marginBottom: 20 },
    input: { borderWidth: 1, padding: 10, marginBottom: 10, borderRadius: 5 },
    result: { marginTop: 20, alignItems: "center" },
});
