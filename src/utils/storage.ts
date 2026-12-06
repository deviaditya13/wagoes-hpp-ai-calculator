import { DEFAULT_COFFEE_MENUS } from "../data/presets";
import { CoffeeMenu } from "../types/hpp";

const STORAGE_KEY = "seduhhpp_menus_v1";
const LATTE_PACK_KEY = "seduhhpp_latte_pack_v1";
const LEMONADE_PACK_KEY = "seduhhpp_lemonade_v1";
const NEW_LATTE_IDS = new Set([
  "greentea-latte",
  "choco-latte",
  "banana-latte",
  "redvelvet-latte",
]);

export function loadInitialMenus(): CoffeeMenu[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(LATTE_PACK_KEY, "1");
      localStorage.setItem(LEMONADE_PACK_KEY, "1");
      return DEFAULT_COFFEE_MENUS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      let migrated = parsed.map((menu: CoffeeMenu) =>
        menu.id === "kopi-susu-aren" &&
        menu.name === "Es Kopi Susu Gula Aren"
          ? { ...menu, name: "Es Kopi Wagoes" }
          : menu
      );

      if (!localStorage.getItem(LATTE_PACK_KEY)) {
        const existingIds = new Set(migrated.map((m: CoffeeMenu) => m.id));
        const missingLattes = DEFAULT_COFFEE_MENUS.filter(
          (m) => NEW_LATTE_IDS.has(m.id) && !existingIds.has(m.id)
        );
        migrated = [...migrated, ...missingLattes];
        localStorage.setItem(LATTE_PACK_KEY, "1");
      }

      if (!localStorage.getItem(LEMONADE_PACK_KEY)) {
        const existingIds = new Set(migrated.map((m: CoffeeMenu) => m.id));
        const lemonadeMenu = DEFAULT_COFFEE_MENUS.find(
          (m) => m.id === "lemonade-coffee"
        );
        if (lemonadeMenu && !existingIds.has("lemonade-coffee")) {
          migrated = [...migrated, lemonadeMenu];
        }
        localStorage.setItem(LEMONADE_PACK_KEY, "1");
      }

      return migrated;
    }
  } catch {
    // Fallback to defaults if storage is unavailable
  }
  return DEFAULT_COFFEE_MENUS;
}

export function saveMenusToStorage(menus: CoffeeMenu[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(menus));
  } catch {
    // Ignore storage quota errors
  }
}
