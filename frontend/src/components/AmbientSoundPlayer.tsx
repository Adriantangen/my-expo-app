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
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius, shadows } from '../theme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

// Ambient music tracks with melodies - using free ambient music URLs
const AMBIENT_SOUNDS = [
  {
    id: 'peaceful-piano',
    name: 'Rolig piano',
    icon: '🎹',
    description: 'Myk pianomelodi for avslapning',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  },
  {
    id: 'ocean-melody',
    name: 'Hav og melodi',
    icon: '🌊',
    description: 'Bølger med rolig bakgrunnsmusikk',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
  },
  {
    id: 'meditation',
    name: 'Meditasjon',
    icon: '🧘',
    description: 'Dyp meditasjonsmusikk',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
  },
  {
    id: 'rain-piano',
    name: 'Regn og piano',
    icon: '🌧️',
    description: 'Regndråper med pianoakkompagnement',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
  },
  {
    id: 'nature-ambient',
    name: 'Naturens melodi',
    icon: '🌲',
    description: 'Skoglyder med ambient musikk',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
  },
  {
    id: 'gentle-waves',
    name: 'Stille hav',
    icon: '🐚',
    description: 'Rolige bølger med drømmende toner',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
  },
  {
    id: 'evening-calm',
    name: 'Kveldsstille',
    icon: '🌙',
    description: 'Fredelig kveldsmelodi',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3',
  },
  {
    id: 'healing-sounds',
    name: 'Helende toner',
    icon: '✨',
    description: 'Terapeutisk ambient musikk',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
  },
  {
    id: 'zen-garden',
    name: 'Zen-hage',
    icon: '🎋',
    description: 'Japansk inspirert ro',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3',
  },
  {
    id: 'dream-flow',
    name: 'Drømmeflyt',
    icon: '💫',
    description: 'Svevende drømmemusikk',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3',
  },
];

interface AmbientSoundPlayerProps {
  visible?: boolean;
}

export default function AmbientSoundPlayer({ visible = true }: AmbientSoundPlayerProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const expoSoundRef = useRef<any>(null);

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

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (Platform.OS === 'web' && audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (expoSoundRef.current) {
        expoSoundRef.current.unloadAsync?.();
      }
    };
  }, []);

  const playSound = async (track: typeof AMBIENT_SOUNDS[0]) => {
    try {
      setIsLoading(true);
      
      // Stop current sound if playing
      await stopSound();

      if (Platform.OS === 'web') {
        // Use HTML5 Audio for web
        const audio = new Audio(track.url);
        audio.loop = true;
        audio.volume = 0.6;
        
        audio.oncanplaythrough = () => {
          audio.play().then(() => {
            setIsPlaying(true);
            setIsLoading(false);
            setModalVisible(false);
          }).catch(err => {
            console.log('Playback error:', err);
            setIsLoading(false);
          });
        };
        
        audio.onerror = (e) => {
          console.log('Audio error:', e);
          setIsLoading(false);
        };
        
        audio.onended = () => {
          if (!audio.loop) {
            setIsPlaying(false);
          }
        };
        
        audioRef.current = audio;
        audio.load();
      } else {
        // Use expo-av for native
        const { Audio } = await import('expo-av');
        
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          staysActiveInBackground: true,
          playsInSilentModeIOS: true,
          shouldDuckAndroid: true,
          playThroughEarpieceAndroid: false,
        });

        const { sound } = await Audio.Sound.createAsync(
          { uri: track.url },
          { 
            shouldPlay: true, 
            isLooping: true,
            volume: 0.6,
          }
        );

        expoSoundRef.current = sound;
        
        sound.setOnPlaybackStatusUpdate((status: any) => {
          if (status.isLoaded) {
            setIsPlaying(status.isPlaying);
          }
        });
        
        setIsLoading(false);
        setModalVisible(false);
      }

      setCurrentTrack(track.id);
      setIsPlaying(true);
    } catch (error) {
      console.log('Error playing sound:', error);
      setIsLoading(false);
    }
  };

  const stopSound = async () => {
    try {
      if (Platform.OS === 'web' && audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current = null;
      }
      if (expoSoundRef.current) {
        await expoSoundRef.current.stopAsync?.();
        await expoSoundRef.current.unloadAsync?.();
        expoSoundRef.current = null;
      }
      setCurrentTrack(null);
      setIsPlaying(false);
    } catch (error) {
      console.log('Error stopping sound:', error);
    }
  };

  const togglePlayPause = async () => {
    try {
      if (Platform.OS === 'web' && audioRef.current) {
        if (isPlaying) {
          audioRef.current.pause();
          setIsPlaying(false);
        } else {
          await audioRef.current.play();
          setIsPlaying(true);
        }
      } else if (expoSoundRef.current) {
        if (isPlaying) {
          await expoSoundRef.current.pauseAsync?.();
        } else {
          await expoSoundRef.current.playAsync?.();
        }
      }
    } catch (error) {
      console.log('Error toggling playback:', error);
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
                  {isLoading && currentTrack === track.id ? (
                    <Text style={styles.loadingText}>...</Text>
                  ) : currentTrack === track.id && isPlaying ? (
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
    borderBottomColor: colors.ui.border,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: colors.ui.border,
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
    borderColor: colors.ui.border,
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
  loadingText: {
    fontSize: 20,
    color: colors.text.tertiary,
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
