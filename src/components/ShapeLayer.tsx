import type { IconType } from 'react-icons';
import {
  LuAnchor, LuApple, LuBackpack, LuBell, LuBike, LuBird, LuBookOpen, LuBug, LuCake, LuCandy, LuCherry, LuCitrus,
  LuCloudRain, LuCloudSnow, LuClover, LuCoffee, LuCookie, LuEgg, LuFish, LuFlower, LuFlower2, LuGhost, LuGift,
  LuGlasses, LuGraduationCap, LuHeart, LuHeartHandshake, LuIceCreamCone, LuLeaf, LuMail, LuMoon, LuMountainSnow,
  LuPartyPopper, LuPencil, LuRabbit, LuSailboat, LuShell, LuSnowflake, LuSparkle, LuSparkles, LuSprout, LuSquirrel,
  LuStar, LuSun, LuSunrise, LuTent, LuTreePalm, LuTreePine, LuUmbrella, LuWaves, LuWheat, LuWind,
} from 'react-icons/lu';
import { scatter } from '../model/shapes';
import type { PageShapes } from '../model/types';

/** Icon name (as in MONTH_SHAPES) to component. Add new icons here and in shapes.ts. */
const SHAPE_ICONS: Record<string, IconType> = {
  Anchor: LuAnchor, Apple: LuApple, Backpack: LuBackpack, Bell: LuBell, Bike: LuBike, Bird: LuBird, BookOpen: LuBookOpen,
  Bug: LuBug, Cake: LuCake, Candy: LuCandy, Cherry: LuCherry, Citrus: LuCitrus, CloudRain: LuCloudRain,
  CloudSnow: LuCloudSnow, Clover: LuClover, Coffee: LuCoffee, Cookie: LuCookie, Egg: LuEgg, Fish: LuFish,
  Flower: LuFlower, Flower2: LuFlower2, Ghost: LuGhost, Gift: LuGift, Glasses: LuGlasses,
  GraduationCap: LuGraduationCap, Heart: LuHeart, HeartHandshake: LuHeartHandshake, IceCreamCone: LuIceCreamCone,
  Leaf: LuLeaf, Mail: LuMail, Moon: LuMoon, MountainSnow: LuMountainSnow, PartyPopper: LuPartyPopper,
  Pencil: LuPencil, Rabbit: LuRabbit, Sailboat: LuSailboat, Shell: LuShell, Snowflake: LuSnowflake,
  Sparkle: LuSparkle, Sparkles: LuSparkles, Sprout: LuSprout, Squirrel: LuSquirrel, Star: LuStar, Sun: LuSun,
  Sunrise: LuSunrise, Tent: LuTent, TreePalm: LuTreePalm, TreePine: LuTreePine, Umbrella: LuUmbrella,
  Waves: LuWaves, Wheat: LuWheat, Wind: LuWind,
};

/** Pale icons scattered behind a page's content. */
export function ShapeLayer({ shapes }: { shapes: PageShapes }) {
  return (
    <div className="page__shapes" style={{ opacity: shapes.strength }} aria-hidden="true">
      {scatter(shapes.names, shapes.seed).map((s, i) => {
        const Icon = SHAPE_ICONS[s.name];
        if (!Icon) return null;
        return (
          <Icon
            key={i}
            className="page__shape"
            size={`${s.size}mm`}
            style={{ left: `${s.x}mm`, top: `${s.y}mm`, transform: `rotate(${s.rot}deg)` }}
          />
        );
      })}
    </div>
  );
}
