export interface Character {
  id: string;
  name: string;
  level: number;
  health: number;
  maxHealth: number;
  mana: number;
  maxMana: number;
  strength: number;
  agility: number;
  intelligence: number;
  vitality: number;
  experience: number;
  experienceToNextLevel: number;
  position: [number, number, number];
  rotation: number;
  class: CharacterClass;
  equipment: Equipment;
  inventory: InventoryItem[];
  skills: Skill[];
  shadows: Shadow[];
}

export type CharacterClass = 'Monarch' | 'Assassin' | 'Mage' | 'Tank' | 'Healer';

export interface Equipment {
  weapon?: Item;
  armor?: Item;
  helmet?: Item;
  gloves?: Item;
  boots?: Item;
  accessory1?: Item;
  accessory2?: Item;
}

export interface Item {
  id: string;
  name: string;
  type: ItemType;
  rarity: Rarity;
  stats: ItemStats;
  description: string;
  icon?: string;
}

export type ItemType = 'weapon' | 'armor' | 'helmet' | 'gloves' | 'boots' | 'accessory' | 'consumable';
export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic';

export interface ItemStats {
  attack?: number;
  defense?: number;
  health?: number;
  mana?: number;
  strength?: number;
  agility?: number;
  intelligence?: number;
  vitality?: number;
}

export interface InventoryItem {
  item: Item;
  quantity: number;
}

export interface Skill {
  id: string;
  name: string;
  description: string;
  level: number;
  maxLevel: number;
  manaCost: number;
  cooldown: number;
  currentCooldown: number;
  damage?: number;
  type: SkillType;
  icon?: string;
}

export type SkillType = 'attack' | 'buff' | 'summon' | 'heal' | 'special';

export interface Shadow {
  id: string;
  name: string;
  level: number;
  health: number;
  maxHealth: number;
  attack: number;
  defense: number;
  position: [number, number, number];
  type: ShadowType;
  isActive: boolean;
}

export type ShadowType = 'soldier' | 'knight' | 'mage' | 'elite' | 'commander';

export interface Enemy {
  id: string;
  name: string;
  level: number;
  health: number;
  maxHealth: number;
  attack: number;
  defense: number;
  position: [number, number, number];
  rotation: number;
  type: EnemyType;
  isBoss: boolean;
  lootTable: LootDrop[];
  experienceReward: number;
  aiState: AIState;
  attackPattern?: AttackPattern;
}

export type EnemyType = 'goblin' | 'orc' | 'spider' | 'golem' | 'demon' | 'dragon' | 'boss';
export type AIState = 'idle' | 'patrol' | 'chase' | 'attack' | 'retreat' | 'dead';

export interface AttackPattern {
  phase: number;
  attacks: Attack[];
  currentAttackIndex: number;
}

export interface Attack {
  name: string;
  damage: number;
  range: number;
  cooldown: number;
  animation: string;
}

export interface LootDrop {
  item: Item;
  dropChance: number;
}

export interface Dungeon {
  id: string;
  name: string;
  level: number;
  floors: Floor[];
  currentFloor: number;
  difficulty: Difficulty;
  description: string;
}

export type Difficulty = 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'SS';

export interface Floor {
  id: string;
  level: number;
  enemies: Enemy[];
  boss?: Enemy;
  loot: Item[];
  isCompleted: boolean;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  type: QuestType;
  objectives: QuestObjective[];
  rewards: QuestReward[];
  isActive: boolean;
  isCompleted: boolean;
}

export type QuestType = 'main' | 'side' | 'daily' | 'event';

export interface QuestObjective {
  description: string;
  current: number;
  target: number;
  isCompleted: boolean;
}

export interface QuestReward {
  type: 'experience' | 'gold' | 'item';
  value: number | Item;
}

export interface GameState {
  player: Character;
  currentDungeon?: Dungeon;
  activeQuests: Quest[];
  completedQuests: Quest[];
  gameTime: number;
  isPaused: boolean;
  showInventory: boolean;
  showSkillTree: boolean;
  showMap: boolean;
}
