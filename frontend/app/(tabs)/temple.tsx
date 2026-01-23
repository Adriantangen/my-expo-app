import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Modal,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTemple, TempleRoom, Decoration } from '../../src/contexts/TempleContext';
import { colors, typography, spacing, borderRadius } from '../../src/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function TempleScreen() {
  const {
    state,
    isLoading,
    getUnlockedRooms,
    getLockedRooms,
    getNextRoom,
    getOwnedDecorations,
    getAvailableDecorations,
    placeDecoration,
    removeDecoration,
    getUnlockedAchievements,
    calculateLevel,
    getPointsForNextLevel,
  } = useTemple();

  const [selectedRoom, setSelectedRoom] = useState<TempleRoom | null>(null);
  const [showDecorationModal, setShowDecorationModal] = useState(false);
  const [showAchievementsModal, setShowAchievementsModal] = useState(false);
  const [viewMode, setViewMode] = useState<'overview' | 'room'>('overview');

  // Animation values
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.9));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Laster tempelet ditt...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const unlockedRooms = getUnlockedRooms();
  const lockedRooms = getLockedRooms();
  const nextRoom = getNextRoom();
  const { progress } = state;
  const currentLevel = calculateLevel(progress.totalPoints);
  const pointsForNext = getPointsForNextLevel();
  const progressPercent = nextRoom 
    ? Math.min((progress.totalPoints / nextRoom.requiredPoints) * 100, 100)
    : 100;

  const renderProgressBar = () => (
    <View style={styles.progressSection}>
      <View style={styles.levelBadge}>
        <Text style={styles.levelText}>Nivå {currentLevel}</Text>
      </View>
      <View style={styles.progressBarContainer}>
        <View style={[styles.progressBar, { width: `${progressPercent}%` }]} />
      </View>
      <View style={styles.pointsInfo}>
        <Text style={styles.pointsText}>{progress.totalPoints} poeng</Text>
        {nextRoom && (
          <Text style={styles.nextRoomText}>
            Neste: {nextRoom.icon} {nextRoom.name} ({nextRoom.requiredPoints} p)
          </Text>
        )}
      </View>
    </View>
  );

  const renderStreakInfo = () => (
    <View style={styles.streakContainer}>
      <View style={styles.streakItem}>
        <Text style={styles.streakEmoji}>🔥</Text>
        <Text style={styles.streakNumber}>{progress.currentStreak}</Text>
        <Text style={styles.streakLabel}>dager på rad</Text>
      </View>
      <View style={styles.streakDivider} />
      <View style={styles.streakItem}>
        <Text style={styles.streakEmoji}>🏆</Text>
        <Text style={styles.streakNumber}>{progress.longestStreak}</Text>
        <Text style={styles.streakLabel}>lengste streak</Text>
      </View>
      <View style={styles.streakDivider} />
      <View style={styles.streakItem}>
        <Text style={styles.streakEmoji}>⭐</Text>
        <Text style={styles.streakNumber}>{getUnlockedAchievements().length}</Text>
        <Text style={styles.streakLabel}>prestasjoner</Text>
      </View>
    </View>
  );

  const renderTempleOverview = () => (
    <Animated.View 
      style={[
        styles.templeOverview,
        { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }
      ]}
    >
      {/* Main Temple Visualization */}
      <View style={styles.templeVisualization}>
        <View style={styles.skyBackground}>
          {/* Stars for high levels */}
          {currentLevel >= 5 && (
            <>
              <Text style={[styles.star, { top: 20, left: 30 }]}>✨</Text>
              <Text style={[styles.star, { top: 40, right: 50 }]}>⭐</Text>
              <Text style={[styles.star, { top: 60, left: 80 }]}>✨</Text>
            </>
          )}
        </View>
        
        {/* Temple Structure */}
        <View style={styles.templeStructure}>
          {/* Roof */}
          <View style={styles.templeRoof}>
            <Text style={styles.roofIcon}>🏛️</Text>
          </View>
          
          {/* Unlocked Rooms Display */}
          <View style={styles.roomsGrid}>
            {unlockedRooms.map((room) => (
              <TouchableOpacity
                key={room.id}
                style={[
                  styles.roomTile,
                  room.category === 'garden' && styles.gardenTile,
                  room.category === 'special' && styles.specialTile,
                ]}
                onPress={() => {
                  setSelectedRoom(room);
                  setViewMode('room');
                }}
              >
                <Text style={styles.roomIcon}>{room.icon}</Text>
                <Text style={styles.roomTileName} numberOfLines={1}>
                  {room.name}
                </Text>
                {room.decorations.length > 0 && (
                  <View style={styles.decorationBadge}>
                    <Text style={styles.decorationBadgeText}>
                      {room.decorations.length}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
        
        {/* Garden Area */}
        <View style={styles.gardenArea}>
          <Text style={styles.grassEmoji}>🌿🌸🌿🌷🌿🌺🌿</Text>
        </View>
      </View>
    </Animated.View>
  );

  const renderLockedRooms = () => (
    <View style={styles.lockedSection}>
      <Text style={styles.sectionTitle}>🔒 Rom som venter på deg</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {lockedRooms.map((room) => (
          <View key={room.id} style={styles.lockedRoomCard}>
            <View style={styles.lockedIconContainer}>
              <Text style={styles.lockedRoomIcon}>{room.icon}</Text>
              <Ionicons 
                name="lock-closed" 
                size={20} 
                color={colors.text.secondary} 
                style={styles.lockIcon}
              />
            </View>
            <Text style={styles.lockedRoomName}>{room.name}</Text>
            <Text style={styles.lockedRoomPoints}>
              {room.requiredPoints} poeng
            </Text>
            <View style={styles.lockedProgressBar}>
              <View 
                style={[
                  styles.lockedProgressFill,
                  { width: `${Math.min((progress.totalPoints / room.requiredPoints) * 100, 100)}%` }
                ]} 
              />
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );

  const renderRoomView = () => {
    if (!selectedRoom) return null;
    
    const roomDecorations = state.decorations.filter(
      d => d.placed && d.roomId === selectedRoom.id
    );
    
    return (
      <View style={styles.roomView}>
        <View style={styles.roomHeader}>
          <TouchableOpacity 
            onPress={() => setViewMode('overview')}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.roomTitle}>
            {selectedRoom.icon} {selectedRoom.name}
          </Text>
          <TouchableOpacity 
            onPress={() => setShowDecorationModal(true)}
            style={styles.decorateButton}
          >
            <Ionicons name="color-palette" size={24} color={colors.accent.primary} />
          </TouchableOpacity>
        </View>
        
        <Text style={styles.roomDescription}>{selectedRoom.description}</Text>
        
        <View style={styles.roomCanvas}>
          {/* Room background based on category */}
          <View style={[
            styles.roomBackground,
            selectedRoom.category === 'garden' && styles.gardenBackground,
            selectedRoom.category === 'special' && styles.specialBackground,
          ]}>
            <Text style={styles.bigRoomIcon}>{selectedRoom.icon}</Text>
          </View>
          
          {/* Placed decorations */}
          <View style={styles.decorationsContainer}>
            {roomDecorations.map((dec, index) => (
              <TouchableOpacity
                key={dec.id}
                style={[
                  styles.placedDecoration,
                  { 
                    left: `${15 + (index % 4) * 20}%`,
                    top: `${30 + Math.floor(index / 4) * 25}%`,
                  }
                ]}
                onLongPress={() => removeDecoration(dec.id)}
              >
                <Text style={styles.decorationIcon}>{dec.icon}</Text>
              </TouchableOpacity>
            ))}
          </View>
          
          {roomDecorations.length === 0 && (
            <TouchableOpacity 
              style={styles.addDecorationHint}
              onPress={() => setShowDecorationModal(true)}
            >
              <Ionicons name="add-circle-outline" size={32} color={colors.text.tertiary} />
              <Text style={styles.hintText}>Trykk for å dekorere</Text>
            </TouchableOpacity>
          )}
        </View>
        
        <Text style={styles.decorationCount}>
          Dekorasjoner: {roomDecorations.length} / {selectedRoom.maxDecorations}
        </Text>
      </View>
    );
  };

  const renderDecorationModal = () => {
    const availableDecorations = getAvailableDecorations();
    
    return (
      <Modal
        visible={showDecorationModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDecorationModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>🎨 Velg dekorasjon</Text>
              <TouchableOpacity onPress={() => setShowDecorationModal(false)}>
                <Ionicons name="close" size={28} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            
            {availableDecorations.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>📦</Text>
                <Text style={styles.emptyText}>
                  Alle dekorasjonene dine er plassert, eller du har ikke låst opp noen ennå!
                </Text>
              </View>
            ) : (
              <ScrollView style={styles.decorationList}>
                {availableDecorations.map((dec) => (
                  <TouchableOpacity
                    key={dec.id}
                    style={styles.decorationItem}
                    onPress={() => {
                      if (selectedRoom) {
                        placeDecoration(dec.id, selectedRoom.id);
                        setShowDecorationModal(false);
                      }
                    }}
                  >
                    <Text style={styles.decorationItemIcon}>{dec.icon}</Text>
                    <View style={styles.decorationItemInfo}>
                      <Text style={styles.decorationItemName}>{dec.name}</Text>
                      <Text style={styles.decorationItemCategory}>{dec.category}</Text>
                    </View>
                    <Ionicons name="add-circle" size={24} color={colors.accent.primary} />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    );
  };

  const renderAchievementsModal = () => {
    const allAchievements = state.progress.achievements;
    
    return (
      <Modal
        visible={showAchievementsModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAchievementsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>🏆 Prestasjoner</Text>
              <TouchableOpacity onPress={() => setShowAchievementsModal(false)}>
                <Ionicons name="close" size={28} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.achievementsList}>
              {allAchievements.map((ach) => (
                <View 
                  key={ach.id} 
                  style={[
                    styles.achievementItem,
                    !ach.unlockedAt && styles.achievementLocked
                  ]}
                >
                  <Text style={styles.achievementIcon}>
                    {ach.unlockedAt ? ach.icon : '🔒'}
                  </Text>
                  <View style={styles.achievementInfo}>
                    <Text style={[
                      styles.achievementName,
                      !ach.unlockedAt && styles.achievementNameLocked
                    ]}>
                      {ach.name}
                    </Text>
                    <Text style={styles.achievementDesc}>{ach.description}</Text>
                  </View>
                  {ach.unlockedAt && (
                    <Ionicons name="checkmark-circle" size={24} color={colors.feedback.success} />
                  )}
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>🏛️ Mitt Tempel</Text>
          <TouchableOpacity 
            style={styles.achievementsButton}
            onPress={() => setShowAchievementsModal(true)}
          >
            <Ionicons name="trophy" size={24} color={colors.accent.primary} />
          </TouchableOpacity>
        </View>
        
        {renderProgressBar()}
        {renderStreakInfo()}
        
        {viewMode === 'overview' ? (
          <>
            {renderTempleOverview()}
            {lockedRooms.length > 0 && renderLockedRooms()}
          </>
        ) : (
          renderRoomView()
        )}
        
        {/* Stats Summary */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>📊 Din aktivitet</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{progress.reflectionsCompleted}</Text>
              <Text style={styles.statLabel}>Refleksjoner</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{progress.diaryEntriesWritten}</Text>
              <Text style={styles.statLabel}>Dagbok</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{progress.chatSessionsHeld}</Text>
              <Text style={styles.statLabel}>Samtaler</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{progress.exercisesCompleted}</Text>
              <Text style={styles.statLabel}>Øvelser</Text>
            </View>
          </View>
        </View>
      </ScrollView>
      
      {renderDecorationModal()}
      {renderAchievementsModal()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: typography.sizes.lg,
    color: colors.text.secondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  title: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold as any,
    color: colors.text.primary,
  },
  achievementsButton: {
    padding: spacing.sm,
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.full,
  },
  
  // Progress Section
  progressSection: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  levelBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.accent.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    marginBottom: spacing.sm,
  },
  levelText: {
    color: '#fff',
    fontWeight: typography.weights.bold as any,
    fontSize: typography.sizes.sm,
  },
  progressBarContainer: {
    height: 12,
    backgroundColor: colors.background.tertiary,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: colors.accent.primary,
    borderRadius: borderRadius.full,
  },
  pointsInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  pointsText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
  },
  nextRoomText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  
  // Streak Section
  streakContainer: {
    flexDirection: 'row',
    backgroundColor: colors.background.card,
    marginHorizontal: spacing.lg,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  streakItem: {
    flex: 1,
    alignItems: 'center',
  },
  streakDivider: {
    width: 1,
    backgroundColor: colors.ui.border,
  },
  streakEmoji: {
    fontSize: 24,
    marginBottom: spacing.xs,
  },
  streakNumber: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold as any,
    color: colors.text.primary,
  },
  streakLabel: {
    fontSize: typography.sizes.xs,
    color: colors.text.secondary,
  },
  
  // Temple Overview
  templeOverview: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  templeVisualization: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    minHeight: 300,
  },
  skyBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 100,
    backgroundColor: '#E8F4FD',
  },
  star: {
    position: 'absolute',
    fontSize: 16,
  },
  templeStructure: {
    padding: spacing.lg,
    paddingTop: 40,
  },
  templeRoof: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  roofIcon: {
    fontSize: 48,
  },
  roomsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  roomTile: {
    width: (SCREEN_WIDTH - spacing.lg * 4) / 3,
    aspectRatio: 1,
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xs,
  },
  gardenTile: {
    backgroundColor: '#E8F5E9',
  },
  specialTile: {
    backgroundColor: '#FFF3E0',
  },
  roomIcon: {
    fontSize: 28,
    marginBottom: spacing.xs,
  },
  roomTileName: {
    fontSize: typography.sizes.xs,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  decorationBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: colors.accent.primary,
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  decorationBadgeText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: typography.weights.bold as any,
  },
  gardenArea: {
    padding: spacing.md,
    alignItems: 'center',
  },
  grassEmoji: {
    fontSize: 24,
    letterSpacing: 8,
  },
  
  // Locked Rooms Section
  lockedSection: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  lockedRoomCard: {
    width: 120,
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginLeft: spacing.lg,
    alignItems: 'center',
    opacity: 0.7,
  },
  lockedIconContainer: {
    position: 'relative',
    marginBottom: spacing.sm,
  },
  lockedRoomIcon: {
    fontSize: 32,
    opacity: 0.5,
  },
  lockIcon: {
    position: 'absolute',
    bottom: -4,
    right: -8,
  },
  lockedRoomName: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium as any,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  lockedRoomPoints: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    marginBottom: spacing.sm,
  },
  lockedProgressBar: {
    width: '100%',
    height: 4,
    backgroundColor: colors.background.tertiary,
    borderRadius: 2,
    overflow: 'hidden',
  },
  lockedProgressFill: {
    height: '100%',
    backgroundColor: colors.accent.primary,
  },
  
  // Room View
  roomView: {
    paddingHorizontal: spacing.lg,
  },
  roomHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  backButton: {
    padding: spacing.sm,
    marginRight: spacing.sm,
  },
  roomTitle: {
    flex: 1,
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold as any,
    color: colors.text.primary,
  },
  decorateButton: {
    padding: spacing.sm,
  },
  roomDescription: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    marginBottom: spacing.lg,
    fontStyle: 'italic',
  },
  roomCanvas: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    minHeight: 300,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  roomBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  gardenBackground: {
    backgroundColor: '#E8F5E9',
  },
  specialBackground: {
    backgroundColor: '#FFF8E1',
  },
  bigRoomIcon: {
    fontSize: 80,
    opacity: 0.3,
  },
  decorationsContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  placedDecoration: {
    position: 'absolute',
    padding: spacing.sm,
  },
  decorationIcon: {
    fontSize: 32,
  },
  addDecorationHint: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -50 }, { translateY: -30 }],
    alignItems: 'center',
  },
  hintText: {
    marginTop: spacing.xs,
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
  },
  decorationCount: {
    textAlign: 'center',
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  
  // Stats Section
  statsSection: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold as any,
    color: colors.accent.primary,
  },
  statLabel: {
    fontSize: typography.sizes.xs,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  
  // Modals
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background.primary,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    maxHeight: '80%',
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
  },
  modalTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold as any,
    color: colors.text.primary,
  },
  
  // Decoration List
  decorationList: {
    padding: spacing.lg,
  },
  decorationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  decorationItemIcon: {
    fontSize: 32,
    marginRight: spacing.md,
  },
  decorationItemInfo: {
    flex: 1,
  },
  decorationItemName: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium as any,
    color: colors.text.primary,
  },
  decorationItemCategory: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  
  // Achievements
  achievementsList: {
    padding: spacing.lg,
  },
  achievementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  achievementLocked: {
    opacity: 0.5,
  },
  achievementIcon: {
    fontSize: 32,
    marginRight: spacing.md,
  },
  achievementInfo: {
    flex: 1,
  },
  achievementName: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
  },
  achievementNameLocked: {
    color: colors.text.secondary,
  },
  achievementDesc: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  
  // Empty State
  emptyState: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
  emptyText: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    textAlign: 'center',
  },
});
