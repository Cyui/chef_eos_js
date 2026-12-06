import * as React from "react";
import MenuRow from "./MenuRow";

const MenuList = ({ menuProducts, setMenuProducts }) => {
  const groupListId = React.useId();
  const groups = [...new Set(menuProducts.map((item) => item.group?.trim()).filter(Boolean))];
  return (
    <div>
      <datalist id={groupListId}>{groups.map((group) => <option key={group} value={group} />)}</datalist>
      {menuProducts.map((item) => {
        return <MenuRow key={item.id} product={item} setMenuProducts={setMenuProducts} groupListId={groupListId} />;
      })}
    </div>
  );
};

export default MenuList;

