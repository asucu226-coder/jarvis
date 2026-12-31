import React, {useEffect, useRef, useState} from 'react';
import {Animated, Easing, Pressable, ScrollView, StatusBar, StyleSheet, Text, View} from 'react-native';
import DeviceInfo from 'react-native-device-info';

const CYAN = '#2EE6FF', GOLD = '#FFB52E', BG = '#061425';
const GB = 1024 ** 3;

function useLoop(duration: number) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.loop(Animated.timing(v, {toValue: 1, duration, easing: Easing.linear, useNativeDriver: true}));
    a.start();
    return () => a.stop();
  }, [v, duration]);
  return v;
}

function Ring({size, duration, color, reverse}: {size: number; duration: number; color: string; reverse?: boolean}) {
  const spin = useLoop(duration).interpolate({inputRange: [0, 1], outputRange: reverse ? ['360deg', '0deg'] : ['0deg', '360deg']});
  return <Animated.View style={[s.ring, {width: size, height: size, borderRadius: size / 2, borderTopColor: color, borderBottomColor: color, transform: [{rotate: spin}]}]} />;
}

function Gauge({label, value, color}: {label: string; value: string; color: string}) {
  return (
    <View style={s.gauge}>
      <View style={[s.circle, {borderColor: color}]}><Text style={s.value}>{value}</Text></View>
      <Text style={s.label}>{label}</Text>
    </View>
  );
}

export default function App() {
  const [info, setInfo] = useState({ram: 0, free: 0, battery: -1});
  const [active, setActive] = useState(false);
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const read = async () => {
      try {
        const [ram, free, battery] = await Promise.all([DeviceInfo.getTotalMemory(), DeviceInfo.getFreeDiskStorage(), DeviceInfo.getBatteryLevel()]);
        setInfo({ram: ram / GB, free: free / GB, battery});
      } catch {}
    };
    read();
    const t = setInterval(read, 5000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!active) { pulse.setValue(1); return; }
    const step = (toValue: number) => Animated.timing(pulse, {toValue, duration: 450, useNativeDriver: true});
    const a = Animated.loop(Animated.sequence([step(1.18), step(0.95)]));
    a.start();
    return () => a.stop();
  }, [active, pulse]);

  const model = !info.ram ? 'Ölçülüyor' : info.ram >= 7 ? 'Qwen 3.5 2B' : 'Qwen 3.5 0.8B';

  return (
    <ScrollView style={s.root} contentContainerStyle={s.content}>
      <StatusBar barStyle="light-content" backgroundColor={BG} />
      <Text style={s.title}>J.A.R.V.I.S</Text>
      <Pressable style={s.core} onPress={() => setActive(!active)} accessibilityLabel="Animasyonu başlat veya durdur">
        <Ring size={260} duration={14000} color={CYAN} />
        <Ring size={215} duration={9000} color={GOLD} reverse />
        <Ring size={170} duration={5000} color={CYAN} />
        <Animated.View style={[s.orb, {transform: [{scale: pulse}]}]} />
      </Pressable>
      <Text style={s.status}>{active ? 'Animasyon testi açık' : 'Halkaya dokunun'}</Text>
      <View style={s.row}>
        <Gauge label="Toplam RAM" value={info.ram ? `${info.ram.toFixed(1)} GB` : '…'} color={GOLD} />
        <Gauge label="Boş depolama" value={info.free ? `${info.free.toFixed(0)} GB` : '…'} color={CYAN} />
        <Gauge label="Pil" value={info.battery >= 0 ? `%${Math.round(info.battery * 100)}` : '…'} color={CYAN} />
      </View>
      <View style={s.panel}>
        <Text style={s.value}>Önerilen model: {model}</Text>
        <Text style={s.label}>Model ve sesli sohbet henüz eklenmedi.</Text>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  root: {flex: 1, backgroundColor: BG},
  content: {alignItems: 'center', padding: 20, paddingTop: 52},
  title: {color: CYAN, fontSize: 28, fontWeight: '200', letterSpacing: 10},
  core: {width: 280, height: 280, marginTop: 30, alignItems: 'center', justifyContent: 'center'},
  ring: {position: 'absolute', borderWidth: 3, borderColor: 'rgba(46,230,255,0.15)'},
  orb: {width: 100, height: 100, borderRadius: 50, backgroundColor: CYAN, opacity: 0.85, elevation: 24, shadowColor: CYAN},
  status: {color: '#8FB8D0', marginVertical: 18},
  row: {flexDirection: 'row', alignSelf: 'stretch', justifyContent: 'space-between'},
  gauge: {alignItems: 'center', flex: 1},
  circle: {width: 92, height: 92, borderRadius: 46, borderWidth: 3, alignItems: 'center', justifyContent: 'center'},
  value: {color: '#E8FAFF', fontSize: 16, fontWeight: '600'},
  label: {color: '#8FB8D0', fontSize: 12, marginTop: 8},
  panel: {alignSelf: 'stretch', marginTop: 26, padding: 16, borderWidth: 1, borderColor: 'rgba(46,230,255,0.35)', borderRadius: 12},
});
