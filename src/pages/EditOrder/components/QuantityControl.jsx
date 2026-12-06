import * as React from "react";
import { IconButton, Stack, TextField } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";

export default function QuantityControl({ value, onChange, min = 0, label }) {
  const [text, setText] = React.useState(String(value));
  React.useEffect(() => setText(String(value)), [value]);
  const change = (next) => {
    setText(String(next));
    onChange(next);
  };
  return <Stack direction="row" spacing={0.5} alignItems="center" sx={{ flexShrink: 0 }}>
    <IconButton aria-label={`減少 ${label}`} disabled={Number(value) <= min}
      sx={{ width: 44, height: 44, border: 1, borderColor: "divider" }}
      onClick={() => change(Math.max(min, Number(value) - 1))}>
      <RemoveIcon />
    </IconButton>
    <TextField label="數量" size="small" type="text" value={text} sx={{ width: 68 }}
      slotProps={{ htmlInput: {
        inputMode: "numeric", pattern: "[0-9]*", "aria-label": label, style: { textAlign: "center" },
        onFocus: (event) => event.currentTarget.select(),
        onClick: (event) => event.currentTarget.select(),
        onBlur: () => setText(String(value)),
      } }}
      onChange={(event) => {
        const nextText = event.target.value;
        if (nextText === "") { setText(""); return; }
        const next = Number(nextText);
        if (/^\d+$/.test(nextText) && Number.isSafeInteger(next) && next >= min) change(next);
      }} />
    <IconButton aria-label={`增加 ${label}`} disabled={Number(value) >= Number.MAX_SAFE_INTEGER}
      sx={{ width: 44, height: 44, border: 1, borderColor: "divider" }}
      onClick={() => change(Number(value) + 1)}>
      <AddIcon />
    </IconButton>
  </Stack>;
}
