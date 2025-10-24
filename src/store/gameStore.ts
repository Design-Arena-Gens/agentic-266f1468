import { create } from 'zustand';
import { GameState, Character, Shadow, Item, Quest, Dungeon } from '../types/game';

interface GameStore extends GameState {
  updatePlayer: (updates: Partial<Character>) => void;
  takeDamage: (amount: number) => void;
  heal: (amount: number) => void;
  useMana: (amount: number) => void;
  gainExperience: (amount: number) => void;
  addShadow: (shadow: Shadow) => void;
  removeShadow: (shadowId: string) => void;
  toggleShadow: (shadowId: string) => void;
  addItem: (item: Item) => void;
  removeItem: (itemId: string) => void;
  equipItem: (item: Item) => void;
  unequipItem: (slot: keyof Character['equipment']) => void;
  useSkill: (skillId: string) => void;
  updateSkillCooldown: (skillId: string, cooldown: number) => void;
  setCurrentDungeon: (dungeon: Dungeon | undefined) => void;
  addQuest: (quest: Quest) => void;
  completeQuest: (questId: string) => void;
  togglePause: () => void;
  toggleInventory: () => void;
  toggleSkillTree: () => void;
  toggleMap: () => void;
  updateGameTime: (delta: number) => void;
}

const createInitialPlayer = (): Character => ({
  id: 'sung-jin-woo',
  name: 'Sung Jin-Woo',
  level: 1,
  health: 100,
  maxHealth: 100,
  mana: 50,
  maxMana: 50,
  strength: 10,
  agility: 10,
  intelligence: 10,
  vitality: 10,
  experience: 0,
  experienceToNextLevel: 100,
  position: [0, 0, 0],
  rotation: 0,
  class: 'Monarch',
  equipment: {},
  inventory: [],
  skills: [
    {
      id: 'basic-attack',
      name: 'Basic Attack',
      description: 'A simple melee attack',
      level: 1,
      maxLevel: 10,
      manaCost: 0,
      cooldown: 0.5,
      currentCooldown: 0,
      damage: 15,
      type: 'attack'
    },
    {
      id: 'shadow-extraction',
      name: 'Shadow Extraction',
      description: 'Extract shadows from defeated enemies',
      level: 1,
      maxLevel: 5,
      manaCost: 20,
      cooldown: 10,
      currentCooldown: 0,
      type: 'summon'
    },
    {
      id: 'dash',
      name: 'Dash',
      description: 'Quickly dash forward',
      level: 1,
      maxLevel: 5,
      manaCost: 10,
      cooldown: 3,
      currentCooldown: 0,
      type: 'special'
    }
  ],
  shadows: []
});

export const useGameStore = create<GameStore>((set) => ({
  player: createInitialPlayer(),
  currentDungeon: undefined,
  activeQuests: [],
  completedQuests: [],
  gameTime: 0,
  isPaused: false,
  showInventory: false,
  showSkillTree: false,
  showMap: false,

  updatePlayer: (updates) => set((state) => ({
    player: { ...state.player, ...updates }
  })),

  takeDamage: (amount) => set((state) => {
    const newHealth = Math.max(0, state.player.health - amount);
    return {
      player: { ...state.player, health: newHealth }
    };
  }),

  heal: (amount) => set((state) => {
    const newHealth = Math.min(state.player.maxHealth, state.player.health + amount);
    return {
      player: { ...state.player, health: newHealth }
    };
  }),

  useMana: (amount) => set((state) => {
    const newMana = Math.max(0, state.player.mana - amount);
    return {
      player: { ...state.player, mana: newMana }
    };
  }),

  gainExperience: (amount) => set((state) => {
    let newExp = state.player.experience + amount;
    let newLevel = state.player.level;
    let expToNext = state.player.experienceToNextLevel;

    while (newExp >= expToNext) {
      newExp -= expToNext;
      newLevel += 1;
      expToNext = Math.floor(expToNext * 1.5);
    }

    const levelUps = newLevel - state.player.level;
    const statIncrease = levelUps * 5;

    return {
      player: {
        ...state.player,
        level: newLevel,
        experience: newExp,
        experienceToNextLevel: expToNext,
        maxHealth: state.player.maxHealth + (levelUps * 10),
        health: state.player.maxHealth + (levelUps * 10),
        maxMana: state.player.maxMana + (levelUps * 5),
        mana: state.player.maxMana + (levelUps * 5),
        strength: state.player.strength + statIncrease,
        agility: state.player.agility + statIncrease,
        intelligence: state.player.intelligence + statIncrease,
        vitality: state.player.vitality + statIncrease
      }
    };
  }),

  addShadow: (shadow) => set((state) => ({
    player: {
      ...state.player,
      shadows: [...state.player.shadows, shadow]
    }
  })),

  removeShadow: (shadowId) => set((state) => ({
    player: {
      ...state.player,
      shadows: state.player.shadows.filter(s => s.id !== shadowId)
    }
  })),

  toggleShadow: (shadowId) => set((state) => ({
    player: {
      ...state.player,
      shadows: state.player.shadows.map(s =>
        s.id === shadowId ? { ...s, isActive: !s.isActive } : s
      )
    }
  })),

  addItem: (item) => set((state) => {
    const existingItem = state.player.inventory.find(i => i.item.id === item.id);
    if (existingItem) {
      return {
        player: {
          ...state.player,
          inventory: state.player.inventory.map(i =>
            i.item.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
          )
        }
      };
    }
    return {
      player: {
        ...state.player,
        inventory: [...state.player.inventory, { item, quantity: 1 }]
      }
    };
  }),

  removeItem: (itemId) => set((state) => ({
    player: {
      ...state.player,
      inventory: state.player.inventory.filter(i => i.item.id !== itemId)
    }
  })),

  equipItem: (item) => set((state) => {
    const slot = item.type as keyof Character['equipment'];
    return {
      player: {
        ...state.player,
        equipment: {
          ...state.player.equipment,
          [slot]: item
        }
      }
    };
  }),

  unequipItem: (slot) => set((state) => {
    const equipment = { ...state.player.equipment };
    delete equipment[slot];
    return {
      player: {
        ...state.player,
        equipment
      }
    };
  }),

  useSkill: (skillId) => set((state) => {
    const skill = state.player.skills.find(s => s.id === skillId);
    if (!skill || skill.currentCooldown > 0 || state.player.mana < skill.manaCost) {
      return state;
    }

    return {
      player: {
        ...state.player,
        mana: state.player.mana - skill.manaCost,
        skills: state.player.skills.map(s =>
          s.id === skillId ? { ...s, currentCooldown: s.cooldown } : s
        )
      }
    };
  }),

  updateSkillCooldown: (skillId, cooldown) => set((state) => ({
    player: {
      ...state.player,
      skills: state.player.skills.map(s =>
        s.id === skillId ? { ...s, currentCooldown: Math.max(0, cooldown) } : s
      )
    }
  })),

  setCurrentDungeon: (dungeon) => set({ currentDungeon: dungeon }),

  addQuest: (quest) => set((state) => ({
    activeQuests: [...state.activeQuests, quest]
  })),

  completeQuest: (questId) => set((state) => {
    const quest = state.activeQuests.find(q => q.id === questId);
    if (!quest) return state;

    return {
      activeQuests: state.activeQuests.filter(q => q.id !== questId),
      completedQuests: [...state.completedQuests, { ...quest, isCompleted: true }]
    };
  }),

  togglePause: () => set((state) => ({ isPaused: !state.isPaused })),
  toggleInventory: () => set((state) => ({ showInventory: !state.showInventory })),
  toggleSkillTree: () => set((state) => ({ showSkillTree: !state.showSkillTree })),
  toggleMap: () => set((state) => ({ showMap: !state.showMap })),

  updateGameTime: (delta) => set((state) => ({
    gameTime: state.gameTime + delta,
    player: {
      ...state.player,
      skills: state.player.skills.map(s => ({
        ...s,
        currentCooldown: Math.max(0, s.currentCooldown - delta)
      }))
    }
  }))
}));
