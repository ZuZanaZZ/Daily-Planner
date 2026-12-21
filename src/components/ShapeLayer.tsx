import type { IconType } from 'react-icons';
import {
  LuApple, LuBackpack, LuBeer, LuBell, LuBike, LuBird, LuCake, LuCandy, LuCandyCane, LuCarrot, LuCherry, LuCitrus, LuClover, LuCoffee, LuCrown, LuCupSoda, LuDonut, LuEgg, LuFish, LuFlame, LuFlower, LuFlower2, LuGhost, LuGift, LuGlasses, LuGraduationCap, LuGrape, LuHeart, LuIceCreamCone, LuLeaf, LuMail, LuMoon, LuMountainSnow, LuPartyPopper, LuPencil, LuRabbit, LuSailboat, LuShell, LuShoppingBag, LuSnowflake, LuSoup, LuSparkle, LuSparkles, LuSprout, LuStar, LuSun, LuTent, LuTreePalm, LuTreePine, LuUmbrella, LuWaves, LuWind, LuWine,
} from 'react-icons/lu';
import { scatter } from '../model/shapes';
import type { PageShapes } from '../model/types';

/** Icon name (as in MONTH_SHAPES) to component. Add new icons here and in shapes.ts. */
const SHAPE_ICONS: Record<string, IconType> = {
  Apple: LuApple, Backpack: LuBackpack, Beer: LuBeer, Bell: LuBell, Bike: LuBike, Bird: LuBird, Cake: LuCake, Candy: LuCandy, CandyCane: LuCandyCane, Carrot: LuCarrot, Cherry: LuCherry, Citrus: LuCitrus, Clover: LuClover, Coffee: LuCoffee, Crown: LuCrown, CupSoda: LuCupSoda, Donut: LuDonut, Egg: LuEgg, Fish: LuFish, Flame: LuFlame, Flower: LuFlower, Flower2: LuFlower2, Ghost: LuGhost, Gift: LuGift, Glasses: LuGlasses, GraduationCap: LuGraduationCap, Grape: LuGrape, Heart: LuHeart, IceCreamCone: LuIceCreamCone, Leaf: LuLeaf, Mail: LuMail, Moon: LuMoon, MountainSnow: LuMountainSnow, PartyPopper: LuPartyPopper, Pencil: LuPencil, Rabbit: LuRabbit, Sailboat: LuSailboat, Shell: LuShell, ShoppingBag: LuShoppingBag, Snowflake: LuSnowflake, Soup: LuSoup, Sparkle: LuSparkle, Sparkles: LuSparkles, Sprout: LuSprout, Star: LuStar, Sun: LuSun, Tent: LuTent, TreePalm: LuTreePalm, TreePine: LuTreePine, Umbrella: LuUmbrella, Waves: LuWaves, Wind: LuWind, Wine: LuWine,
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
