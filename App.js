import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Animated, Dimensions } from 'react-native';
import { BarChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;

export default function App() {
  const [startTime, setStartTime] = useState("06:00");
  const [times, setTimes] = useState([""]);
  const [result, setResult] = useState("");
  const [chartData, setChartData] = useState([]);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  const addField = () => setTimes([...times, ""]);

  const updateTime = (index, value) => {
    const newTimes = [...times];
    newTimes[index] = value;
    setTimes(newTimes);
  };

  const calculate = () => {
    let totalMinutes = 0;
    const durations = [];

    const [sh, sm] = startTime.split(":").map(Number);
    const start = sh * 60 + sm;

    times.forEach((t) => {
      if (!t) return;

      let [h, m] = t.split(":").map(Number);
      let current = h * 60 + m;

      if (current < start) current += 24 * 60;

      const diff = current - start;
      totalMinutes += diff;
      durations.push(diff / 60);
    });

    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    setResult(`${hours} hours ${minutes} minutes`);
    setChartData(durations);

    scaleAnim.setValue(0.8);
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 5,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.ScrollView style={[styles.container, { opacity: fadeAnim }]}>
      <Animated.Text style={[styles.title, { transform: [{ scale: scaleAnim }] }]}>
        🐦 Kabootar Time Calculator
      </Animated.Text>

      <View style={styles.card}>
        <Text style={styles.label}>Start Time</Text>
        <TextInput value={startTime} onChangeText={setStartTime} style={styles.input} />
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Enter Times</Text>
        {times.map((t, i) => (
          <TextInput key={i} value={t} onChangeText={(v) => updateTime(i, v)} style={styles.input} />
        ))}
        <TouchableOpacity style={styles.secondaryBtn} onPress={addField}>
          <Text style={styles.btnText}>+ Add Time</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.primaryBtn} onPress={calculate}>
        <Text style={styles.btnText}>Calculate</Text>
      </TouchableOpacity>

      {result ? (
        <Animated.View style={[styles.resultCard, { transform: [{ scale: scaleAnim }] }]}>
          <Text style={styles.resultText}>Total Time</Text>
          <Text style={styles.resultValue}>{result}</Text>
        </Animated.View>
      ) : null}

      {chartData.length > 0 && (
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>📊 Flight Time Analysis</Text>
          <BarChart
            data={{
              labels: chartData.map((_, i) => `${i+1}`),
              datasets: [{ data: chartData }]
            }}
            width={screenWidth - 40}
            height={220}
            chartConfig={{
              backgroundGradientFrom: "#1e293b",
              backgroundGradientTo: "#0f172a",
              color: () => "#22c55e",
              labelColor: () => "#cbd5e1"
            }}
          />
        </View>
      )}
    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#0f172a' },
  title: { fontSize: 22, color: 'white', marginBottom: 20 },
  card: { backgroundColor: '#1e293b', padding: 15, borderRadius: 15, marginBottom: 15 },
  label: { color: '#cbd5e1' },
  input: { backgroundColor: '#0b1220', color: 'white', padding: 10, borderRadius: 10, marginTop: 5 },
  primaryBtn: { backgroundColor: '#22c55e', padding: 15, borderRadius: 15, alignItems: 'center' },
  secondaryBtn: { backgroundColor: '#334155', padding: 10, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  btnText: { color: 'white' },
  resultCard: { marginTop: 20, padding: 20, backgroundColor: '#22c55e', borderRadius: 15, alignItems: 'center' },
  resultText: { color: 'white' },
  resultValue: { color: 'white', fontSize: 20 },
  chartCard: { marginTop: 20, padding: 15, backgroundColor: '#1e293b', borderRadius: 15 },
  chartTitle: { color: 'white', marginBottom: 10 }
});