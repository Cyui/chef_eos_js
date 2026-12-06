import * as React from "react";
import { Alert, Box, Button, Checkbox, Collapse, FormControl, InputLabel, MenuItem,
  Select, Stack, TextField, Typography } from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import { CProduct, COption } from "../../../model/invoice";

export default function ProductPicker({ menu, onConfirm, onCancel }) {
  const [selections, setSelections] = React.useState({});
  const update = (id, patch) => setSelections((items) => ({
    ...items, [id]: { checked: false, quantity: "0", optionId: "", expanded: false, ...items[id], ...patch },
  }));
  const invalidQuantity = (value) => !Number.isSafeInteger(Number(value)) || Number(value) < 0;
  const invalid = menu.products.some(({ id }) => selections[id]?.checked && invalidQuantity(selections[id].quantity));
  const selectedCount = menu.products.filter(({ id }) => selections[id]?.checked && Number(selections[id].quantity) > 0).length;
  const confirm = () => {
    if (invalid) return;
    const additions = menu.products.flatMap((product) => {
      const selection = selections[product.id];
      if (!selection?.checked || Number(selection.quantity) <= 0) return [];
      const option = menu.options.find((item) => item.valid.includes(product.id) && item.option.id === selection.optionId)?.option;
      return [{
        product: new CProduct(product.id, product.name, product.price,
          option ? [new COption(option.id, option.tag, option.diff)] : undefined),
        quantity: Number(selection.quantity),
      }];
    });
    onConfirm(additions);
  };

  return <Box sx={{ p: 2, maxWidth: 720, mx: "auto" }}>
    <Typography variant="h6" component="h1">新增品項</Typography>
    <Typography color="text.secondary" sx={{ my: 2 }}>勾選品項並填寫數量，只有已勾選且數量大於 0 的品項會加入訂單。</Typography>
    {menu.products.length === 0 && <Alert severity="info">目前沒有菜單品項，請先至設定建立菜單。</Alert>}
    {menu.products.map((product, index) => {
      const selection = selections[product.id] || { checked: false, quantity: "0", optionId: "", expanded: false };
      const options = menu.options.filter((item) => item.valid.includes(product.id));
      const option = options.find((item) => item.option.id === selection.optionId)?.option;
      const labelId = `picker-option-${index}`;
      const invalid = selection.checked && invalidQuantity(selection.quantity);
      return <Box key={product.id} sx={{ borderBottom: 1, borderColor: "divider", py: 1.5 }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Checkbox checked={selection.checked} onChange={(event) => update(product.id, { checked: event.target.checked })}
            slotProps={{ input: { "aria-label": `選取 ${product.name}` } }} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ overflowWrap: "anywhere" }}>{product.name}</Typography>
            <Typography variant="body2" color="text.secondary">單價：{product.price + (option?.diff || 0)}{option ? ` · ${option.tag}` : ""}</Typography>
          </Box>
          {options.length > 0 && <Button size="small" sx={{ minWidth: 52 }} aria-label={`${product.name} 規格`}
            aria-expanded={selection.expanded} aria-controls={`${labelId}-panel`}
            onClick={() => update(product.id, { expanded: !selection.expanded })}
            endIcon={selection.expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}>
            規格
          </Button>}
          <TextField label="數量" type="number" size="small" sx={{ width: 84, flexShrink: 0 }}
            value={selection.quantity} error={invalid}
            slotProps={{ htmlInput: { min: 0, step: 1, "aria-label": `${product.name} 數量` } }}
            onChange={(event) => update(product.id, { quantity: event.target.value })} />
        </Stack>
        {options.length > 0 && <Collapse in={selection.expanded}>
          <Box id={`${labelId}-panel`} sx={{ ml: 6, mt: 2 }}>
            <FormControl fullWidth size="small">
              <InputLabel id={labelId}>規格與加價</InputLabel>
              <Select labelId={labelId} label="規格與加價" value={selection.optionId}
                onChange={(event) => update(product.id, { optionId: event.target.value })}>
                <MenuItem value="">原品項（不加規格）</MenuItem>
                {options.map(({ option }) => <MenuItem key={option.id} value={option.id}>
                  {option.tag}（{option.diff >= 0 ? "+" : ""}{option.diff}）
                </MenuItem>)}
              </Select>
            </FormControl>
          </Box>
        </Collapse>}
      </Box>;
    })}
    {invalid && <Alert severity="error" sx={{ mt: 2 }}>數量請輸入 0 或正整數。</Alert>}
    <Stack direction="row" spacing={2} sx={{ mt: 3, mb: 4 }}>
      <Button variant="outlined" onClick={onCancel}>取消並返回</Button>
      <Button variant="contained" disabled={invalid || selectedCount === 0} onClick={confirm}>確定加入（{selectedCount} 項）</Button>
    </Stack>
  </Box>;
}
