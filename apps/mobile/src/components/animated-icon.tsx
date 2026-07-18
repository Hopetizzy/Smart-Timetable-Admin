import { Ionicons } from '@expo/vector-icons';
import * as SplashScreen from 'expo-splash-screen';
import { useState } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, Keyframe } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

const SCREEN_HEIGHT = Dimensions.get('screen').height;
const DURATION = 800;

export function AnimatedSplashOverlay() {
  const [animate, setAnimate] = useState(false);
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  const fadeOutKeyframe = new Keyframe({
    0: {
      opacity: 1,
    },
    60: {
      opacity: 1,
    },
    100: {
      opacity: 0,
      easing: Easing.out(Easing.cubic),
    },
  });

  return animate ? (
    <Animated.View
      entering={fadeOutKeyframe.duration(DURATION).withCallback((finished) => {
        'worklet';
        if (finished) {
          scheduleOnRN(setVisible, false);
        }
      })}
      style={styles.splashOverlay}>
      <SplashContent />
    </Animated.View>
  ) : (
    <View
      onLayout={() => {
        SplashScreen.hideAsync().finally(() => {
          setAnimate(true);
        });
      }}
      style={styles.splashOverlay}>
      <SplashContent />
    </View>
  );
}

function SplashContent() {
  return (
    <View style={styles.contentWrapper}>
      {/* Logo area */}
      <View style={styles.logoSection}>
        <View style={styles.logoCircle}>
          <Ionicons name="school-outline" size={48} color="#ffffff" />
        </View>

        <Text style={styles.title}>SMART TIMETABLE</Text>
        <Text style={styles.subtitle}>Your Schedule, Organized.</Text>
      </View>

      {/* Pagination dots (decorative, matches mockup) */}
      <View style={styles.dotsContainer}>
        <View style={[styles.dot, styles.dotActive]} />
        <View style={styles.dot} />
        <View style={styles.dot} />
      </View>
    </View>
  );
}

// NOTE: AnimatedIcon is retained for backward compatibility but is unused in the new flow
export function AnimatedIcon() {
  return (
    <View style={styles.iconFallback}>
      <Ionicons name="school-outline" size={40} color="#ffffff" />
    </View>
  );
}

const styles = StyleSheet.create({
  splashOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#1a56db',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  contentWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 80,
    width: '100%',
  },
  logoSection: {
    alignItems: 'center',
    gap: 16,
  },
  logoCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    color: '#ffffff',
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: 2,
    textAlign: 'center',
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.75)',
    fontSize: 17,
    fontWeight: '500',
    letterSpacing: 0.5,
    textAlign: 'center',
    marginTop: 4,
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 10,
    position: 'absolute',
    bottom: 60,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  dotActive: {
    backgroundColor: '#ffffff',
    width: 28,
    borderRadius: 5,
  },
  iconFallback: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: '#1a56db',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
