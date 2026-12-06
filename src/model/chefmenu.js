import { COption, CProduct } from "./invoice";

class CMenu {
  constructor() {
    this.products = [];
    this.options = [];
  }
}

// Group is optional menu metadata; order products keep their existing structure.
const menuProductFromObject = (item) => {
  const product = new CProduct(item.id, item.name, item.price);
  if (typeof item.group === "string" && item.group) product.group = item.group;
  return product;
};

export function groupMenuProducts(products) {
  const groups = new Map();
  const ungrouped = [];
  for (const product of products) {
    const name = typeof product.group === "string" ? product.group.trim() : "";
    if (!name) { ungrouped.push(product); continue; }
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(product);
  }
  const result = [...groups].map(([name, products]) => ({ name, products }));
  if (ungrouped.length) result.push({ name: null, products: ungrouped });
  return result;
}

const menuFromObject = (obj) => {
  const menu = new CMenu();

  menu.products = obj.products.map(menuProductFromObject);

  menu.options = obj.options.map((element) => {
    return {
      option: new COption(
        element.option.id,
        element.option.tag,
        element.option.diff
      ),
      valid: [...element.valid],
    };
  });

  return menu;
};

export { CMenu, menuFromObject, menuProductFromObject };

