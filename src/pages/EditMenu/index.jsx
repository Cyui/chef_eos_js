import * as React from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import IconButton from "@mui/material/IconButton";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import DoneIcon from "@mui/icons-material/Done";
import KeyboardReturnIcon from "@mui/icons-material/KeyboardReturn";
import MenuList from "./components/MenuList";
import { useNavigate } from "react-router-dom";
import { CProduct } from "../../model/invoice";
import { menuProductFromObject } from "../../model/chefmenu";
import * as firebase from "../../model/firebase";
import { v4 } from "uuid";

import Alert from "@mui/material/Alert";
import useAsyncAction from "../../hooks/useAsyncAction";
import Typography from "@mui/material/Typography";

const EditMenu = () => {
  const navigate = useNavigate();

  const [menuProducts, setMenuProducts] = React.useState(() => firebase.Menu.products.map(menuProductFromObject));
  const { run, pending, error } = useAsyncAction("儲存失敗，請稍後再試。");
  const [sorting, setSorting] = React.useState(false);

  const handleSubmitClick = () => run(async () => {
    const products = menuProducts.map((item) => menuProductFromObject({ ...item, group: item.group?.trim() }));
    await firebase.pushMenuToFirebase({ ...firebase.Menu, products });
    navigate(-1);
  });

  const handleCancelClick = () => {
    navigate("/");
  };

  const handleReturnClick = () => {
    navigate(-1);
  };

  return (
    <Box sx={{ m: 0 }}>
      {error && <Alert severity="error">{error}</Alert>}
      <div>
        <Typography sx={{ m: 2 }} color="text.secondary">長按左側拖曳把手，上下移動可調整品項順序；按儲存後生效。</Typography>
        <Typography variant="body2" sx={{ mx: 2, mb: 2 }} color="text.secondary">分類為選填，留空表示不分類。</Typography>
        <MenuList menuProducts={menuProducts} setMenuProducts={setMenuProducts} disabled={pending} onSortingChange={setSorting} />

        <IconButton
          sx={{ m: 1 }}
          aria-label="add"
          color="primary"
          disabled={pending || sorting}
          onClick={() =>
            setMenuProducts((menuProducts) => [...menuProducts, new CProduct(v4(), "", 0)])
          }
        >
          <AddIcon />
        </IconButton>

        <Stack direction="row" spacing={1} sx={{ mb: 10 }}>
                    <div>
            <IconButton
              sx={{ m: 1 }}
              aria-label="return"
              color="primary"
              onClick={handleReturnClick} disabled={pending || sorting}
            >
              <KeyboardReturnIcon />
            </IconButton>
          </div>
          <div>
            <IconButton sx={{ m: 1 }} aria-label="cancel" color="error" onClick={handleCancelClick} disabled={pending || sorting}>
              <CloseIcon />
            </IconButton>
          </div>
          <div>
            <IconButton
              sx={{ m: 1, mx: 6 }}
              aria-label="submit"
              color="success"
              onClick={handleSubmitClick}
              disabled={pending || sorting}
            >
              <DoneIcon />
            </IconButton>
          </div>
                  </Stack>
      </div>
    </Box>
  );
};

export default EditMenu;

