import {
  Accessibility, Anchor, Bed, Building, Building2, Camera, Car, Check, Compass, DoorOpen,
  Droplets, FerrisWheel, Gem, HeartPulse, Home, Info, Landmark, Leaf, LifeBuoy, MapPin,
  Moon, Mountain, Shield, ShoppingBag, Soup, Sparkles, Sprout, Tent, TentTree, Theater,
  TreePalm, Trees, User, Utensils, Waves, Wheat, Wifi, type LucideIcon,
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  trees: Trees,
  waves: Waves,
  mountain: Mountain,
  droplets: Droplets,
  water: Waves,
  palmtree: TreePalm,
  theater: Theater,
  landmark: Landmark,
  sparkles: Sparkles,
  home: Home,
  building: Building,
  'building-2': Building2,
  leaf: Leaf,
  gem: Gem,
  utensils: Utensils,
  sprout: Sprout,
  wheat: Wheat,
  'ferris-wheel': FerrisWheel,
  'shopping-bag': ShoppingBag,
  'map-pin': MapPin,
  compass: Compass,
  // fasilitas
  car: Car,
  door: DoorOpen,
  moon: Moon,
  soup: Soup,
  wifi: Wifi,
  user: User,
  bed: Bed,
  camera: Camera,
  tent: Tent,
  info: Info,
  'tent-tree': TentTree,
  'life-buoy': LifeBuoy,
  anchor: Anchor,
  accessibility: Accessibility,
  'heart-pulse': HeartPulse,
  shield: Shield,
  check: Check,
};

interface DynamicIconProps {
  name: string;
  size?: number;
  className?: string;
}

/** Render ikon lucide berdasarkan nama string dari database. */
export function DynamicIcon({ name, size = 18, className }: DynamicIconProps) {
  const Icon = ICON_MAP[name] ?? MapPin;
  return <Icon size={size} className={className} />;
}
