import TextField from "@mui/material/TextField";
import Stack from "@mui/material/Stack";
import IconButton from "@mui/material/IconButton";
import DeleteIcon from "@mui/icons-material/Delete";
import { menuProductFromObject } from "../../../model/chefmenu";

const MenuRow = ({ product, setMenuProducts, groupListId }) => {
  const updateProduct = (changes) => {
    setMenuProducts((products) => products.map((item) => item.id === product.id
      ? menuProductFromObject({ ...item, ...changes })
      : item));
  };

  return (
    <div>
      <Stack direction="row" spacing={1} useFlexGap sx={{ m: 2, flexWrap: "wrap", alignItems: "flex-start" }}>
        <div>
          <TextField
            sx={{ width: 164 }}
            id={`textName-${product.id}`}
            label="品項"
            variant="outlined"

            value={product.name}
            onChange={(e) => {
              updateProduct({ name: e.target.value });
                          }}
          />
        </div>

        <div>
          <TextField
            sx={{ width: 140 }}
            id={`textPrice-${product.id}`}
            label="價格"
            variant="outlined"

            value={product.price}
            onChange={(e) => {
              updateProduct({ price: Number(e.target.value) || 0 });
                          }}
          />
        </div>

        <TextField sx={{ width: 164 }} id={`textGroup-${product.id}`} label="分類名稱（選填）"
          value={product.group || ""} helperText="留空表示不分類"
          slotProps={{ htmlInput: { list: groupListId } }}
          onChange={(event) => updateProduct({ group: event.target.value })} />

        <IconButton
          aria-label="delete"
          onClick={() => {
            setMenuProducts((products) => {
              return products.filter((item) => item.id !== product.id);
            });
          }}
        >
          <DeleteIcon />
        </IconButton>
      </Stack>
    </div>
  );
};

export default MenuRow;

