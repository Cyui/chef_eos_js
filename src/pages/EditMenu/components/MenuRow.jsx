import TextField from "@mui/material/TextField";
import Stack from "@mui/material/Stack";
import IconButton from "@mui/material/IconButton";
import DeleteIcon from "@mui/icons-material/Delete";
import { menuProductFromObject } from "../../../model/chefmenu";

const MenuRow = ({ product, setMenuProducts, groupListId, disabled = false }) => {
  const fieldStyle = { minWidth: 0, "& .MuiOutlinedInput-input": { px: { xs: 0.5, sm: 1.75 }, fontSize: 16 } };
  const updateProduct = (changes) => {
    setMenuProducts((products) => products.map((item) => item.id === product.id
      ? menuProductFromObject({ ...item, ...changes })
      : item));
  };

  return (
    <div>
      <Stack sx={{ display: "grid", gridTemplateColumns: {
        xs: "minmax(0, 1fr) 52px calc(4em + 32px) 28px",
        sm: "minmax(0, 1fr) 80px calc(4em + 32px) 40px",
        md: "minmax(0, 1fr) 80px calc(4em + 32px) 44px",
      }, fontSize: 16, gap: { xs: 0.25, sm: 1 }, alignItems: "center", minWidth: 0 }}>
        <div>
          <TextField
            fullWidth disabled={disabled} size="small" sx={fieldStyle} slotProps={{ inputLabel: { shrink: true } }}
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
            fullWidth disabled={disabled} size="small" sx={fieldStyle}
            slotProps={{ inputLabel: { shrink: true }, htmlInput: { inputMode: "decimal" } }}
            id={`textPrice-${product.id}`}
            label="價格"
            variant="outlined"

            value={product.price}
            onChange={(e) => {
              updateProduct({ price: Number(e.target.value) || 0 });
                          }}
          />
        </div>

        <TextField fullWidth disabled={disabled} size="small" sx={{ minWidth: 0,
          "& .MuiOutlinedInput-input": { px: 0.5, fontSize: 16 },
        }} id={`textGroup-${product.id}`} label="分類"
          value={product.group || ""}
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { list: groupListId, "aria-label": "分類名稱（選填）", title: "分類名稱（選填）" } }}
          onChange={(event) => updateProduct({ group: event.target.value })} />

        <IconButton
          aria-label="delete"
          disabled={disabled} sx={{ width: { xs: 28, sm: 40, md: 44 }, height: 40, p: 0, "& .MuiSvgIcon-root": { fontSize: { xs: 20, sm: 24 } } }}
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

