import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  Animated,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import { colors, typography, spacing, borderRadius, shadows } from '../theme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

// Ambient music tracks with melodies - using free ambient music URLs
const AMBIENT_SOUNDS = [
  {
    id: 'peaceful-piano',
    name: 'Rolig piano',
    icon: '🎹',
    description: 'Myk pianomelodi for avslapning',
    url: 'https://cdn.pixabay.com/audio/2024/11/04/audio_a22587fa15.mp3', // Peaceful piano
  },
  {
    id: 'ocean-melody',
    name: 'Hav og melodi',
    icon: '🌊',
    description: 'Bølger med rolig bakgrunnsmusikk',
    url: 'https://cdn.pixabay.com/audio/2024/09/26/audio_fe5c598351.mp3', // Ocean ambient
  },
  {
    id: 'meditation',
    name: 'Meditasjon',
    icon: '🧘',
    description: 'Dyp meditasjonsmusikk',
    url: 'https://cdn.pixabay.com/audio/2024/04/17/audio_273f50ac2b.mp3', // Meditation
  },
  {
    id: 'rain-piano',
    name: 'Regn og piano',
    icon: '🌧️',
    description: 'Regndråper med pianoakkompagnement',
    url: 'https://cdn.pixabay.com/audio/2023/10/30/audio_d4f128e00b.mp3', // Rain ambient
  },
  {
    id: 'nature-ambient',
    name: 'Naturens melodi',
    icon: '🌲',
    description: 'Skoglyder med ambient musikk',
    url: 'https://cdn.pixabay.com/audio/2024/07/19/audio_77fdc3ce22.mp3', // Nature ambient
  },
  {
    id: 'gentle-waves',
    name: 'Stille hav',
    icon: '🐚',
    description: 'Rolige bølger med drømmende toner',
    url: 'https://cdn.pixabay.com/audio/2024/02/14/audio_02c445e498.mp3', // Calm waves
  },
  {
    id: 'evening-calm',
    name: 'Kveldsstille',
    icon: '🌙',
    description: 'Fredelig kveldsmelodi',
    url: 'https://cdn.pixabay.com/audio/2024/05/16/audio_166766aaeb.mp3', // Evening calm
  },
  {
    id: 'healing-sounds',
    name: 'Helende toner',
    icon: '✨',
    description: 'Terapeutisk ambient musikk',
    url: 'https://cdn.pixabay.com/audio/2023/07/06/audio_3649753d61.mp3', // Healing
  },
  {
    id: 'zen-garden',
    name: 'Zen-hage',
    icon: '🎋',
    description: 'Japansk inspirert ro',
    url: 'https://cdn.pixabay.com/audio/2024/08/27/audio_3e7dc2f12f.mp3', // Zen
  },
  {
    id: 'dream-flow',
    name: 'Drømmeflyt',
    icon: '💫',
    description: 'Svevende drømmemusikk',
    url: 'https://cdn.pixabay.com/audio/2022/05/13/audio_0de5d01717.mp3', // Dream ambient
  },
];

interface AmbientSoundPlayerProps {
  visible?: boolean;
}

export default function AmbientSoundPlayer({ visible = true }: AmbientSoundPlayerProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const [currentSound, setCurrentSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Pulse animation when playing
  useEffect(() => {
    if (isPlaying) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.15,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isPlaying]);

  // Cleanup sound on unmount
  useEffect(() => {
    return () => {
      if (currentSound) {
        currentSound.unloadAsync();
      }
    };
  }, [currentSound]);

  const playSound = async (track: typeof AMBIENT_SOUNDS[0]) => {
    try {
      setIsLoading(true);
      
      // Stop current sound if playing
      if (currentSound) {
        await currentSound.stopAsync();
        await currentSound.unloadAsync();
      }

      // Configure audio mode
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });

      // Load and play new sound
      const { sound } = await Audio.Sound.createAsync(
        { uri: track.url },
        { 
          shouldPlay: true, 
          isLooping: true,
          volume: 0.6,
        }
      );

      setCurrentSound(sound);
      setCurrentTrack(track.id);
      setIsPlaying(true);
      setIsLoading(false);
      setModalVisible(false);

      // Handle playback status updates
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded) {
          setIsPlaying(status.isPlaying);
        }
      });
    } catch (error) {
      console.log('Error playing sound:', error);
      setIsLoading(false);
    }
  };

  const stopSound = async () => {
    if (currentSound) {
      await currentSound.stopAsync();
      await currentSound.unloadAsync();
      setCurrentSound(null);
      setCurrentTrack(null);
      setIsPlaying(false);
    }
  };

  const togglePlayPause = async () => {
    if (currentSound) {
      if (isPlaying) {
        await currentSound.pauseAsync();
      } else {
        await currentSound.playAsync();
      }
    }
  };

  const getCurrentTrackInfo = () => {
    return AMBIENT_SOUNDS.find(s => s.id === currentTrack);
  };

  if (!visible) return null;

  return (
    <>
      {/* Floating Music Button */}
      <TouchableOpacity
        style={styles.floatingButton}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.8}
      >
        <Animated.View style={[
          styles.floatingButtonInner,
          isPlaying && { transform: [{ scale: pulseAnim }] }
        ]}>
          {isPlaying ? (
            <View style={styles.playingIndicator}>
              <Ionicons name="musical-notes" size={20} color="#fff" />
              <View style={styles.soundBars}>
                <Animated.View style={[styles.soundBar, styles.soundBar1]} />
                <Animated.View style={[styles.soundBar, styles.soundBar2]} />
                <Animated.View style={[styles.soundBar, styles.soundBar3]} />
              </View>
            </View>
          ) : (
            <Ionicons name="musical-notes-outline" size={22} color="#fff" />
          )}
        </Animated.View>
      </TouchableOpacity>

      {/* Sound Selection Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setModalVisible(false)}
        >
          <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <View style={styles.modalHandle} />
              <Text style={styles.modalTitle}>Velg bakgrunnsmusikk</Text>
              <Text style={styles.modalSubtitle}>Rolig musikk mens du reflekterer</Text>
            </View>

            {/* Currently Playing */}
            {isPlaying && currentTrack && (
              <View style={styles.nowPlaying}>
                <View style={styles.nowPlayingInfo}>
                  <Text style={styles.nowPlayingLabel}>Spiller nå</Text>
                  <Text style={styles.nowPlayingTrack}>
                    {getCurrentTrackInfo()?.icon} {getCurrentTrackInfo()?.name}
                  </Text>
                </View>
                <View style={styles.nowPlayingControls}>
                  <TouchableOpacity 
                    style={styles.controlButton}
                    onPress={togglePlayPause}
                  >
                    <Ionicons 
                      name={isPlaying ? "pause" : "play"} 
                      size={24} 
                      color={colors.accent.primary} 
                    />
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.controlButton}
                    onPress={stopSound}
                  >
                    <Ionicons name="stop" size={24} color="#E07B67" />
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* Sound List */}
            <ScrollView 
              style={styles.soundList}
              showsVerticalScrollIndicator={false}
            >
              {AMBIENT_SOUNDS.map((track) => (
                <TouchableOpacity
                  key={track.id}
                  style={[
                    styles.soundItem,
                    currentTrack === track.id && styles.soundItemActive
                  ]}
                  onPress={() => playSound(track)}
                  disabled={isLoading}
                >
                  <Text style={styles.soundIcon}>{track.icon}</Text>
                  <View style={styles.soundInfo}>
                    <Text style={[
                      styles.soundName,
                      currentTrack === track.id && styles.soundNameActive
                    ]}>
                      {track.name}
                    </Text>
                    <Text style={styles.soundDescription}>{track.description}</Text>
                  </View>
                  {currentTrack === track.id && isPlaying ? (
                    <View style={styles.playingBadge}>
                      <Ionicons name="volume-high" size={18} color="#fff" />
                    </View>
                  ) : (
                    <Ionicons name="play-circle-outline" size={28} color={colors.text.tertiary} />
                  )}
                </TouchableOpacity>
              ))}
              <View style={{ height: 20 }} />
            </ScrollView>

            {/* Close Button */}
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Lukk</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  floatingButton: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 100,
    padding: spacing.xs,
  },
  floatingButtonInner: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(74, 124, 89, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.md,
  },
  playingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  soundBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 16,
    gap: 2,
  },
  soundBar: {
    width: 3,
    backgroundColor: '#fff',
    borderRadius: 2,
  },
  soundBar1: {
    height: 8,
  },
  soundBar2: {
    height: 14,
  },
  soundBar3: {
    height: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background.primary,
    borderTopLeftRadius: borderRadius['2xl'],
    borderTopRightRadius: borderRadius['2xl'],
    maxHeight: SCREEN_HEIGHT * 0.75,
    paddingBottom: spacing.xl,
  },
  modalHeader: {
    alignItems: 'center',
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: colors.border.medium,
    borderRadius: 2,
    marginBottom: spacing.md,
  },
  modalTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  modalSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  nowPlaying: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.accent.tertiary,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
  },
  nowPlayingInfo: {
    flex: 1,
  },
  nowPlayingLabel: {
    fontSize: typography.sizes.xs,
    color: colors.accent.primary,
    fontWeight: typography.weights.medium,
    marginBottom: 2,
  },
  nowPlayingTrack: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  nowPlayingControls: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  controlButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.background.card,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  soundList: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.md,
  },
  soundItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  soundItemActive: {
    borderColor: colors.accent.primary,
    backgroundColor: colors.accent.tertiary,
  },
  soundIcon: {
    fontSize: 32,
    marginRight: spacing.md,
  },
  soundInfo: {
    flex: 1,
  },
  soundName: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: 2,
  },
  soundNameActive: {
    color: colors.accent.primary,
  },
  soundDescription: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  playingBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.accent.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.text.secondary,
  },
});
