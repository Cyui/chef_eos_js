import * as React from "react";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Stack from "@mui/material/Stack";
import * as Colors from "@mui/material/colors";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import DoneIcon from "@mui/icons-material/Done";
import KeyboardReturnIcon from "@mui/icons-material/KeyboardReturn";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import EditInfo from "./components/EditInfo";
import OrderList from "./components/OrderList";
import ProductPicker from "./components/ProductPicker";
import { mergeOrders } from "../../model/order-selection";
import { useNavigate, useLocation } from "react-router-dom";
import { invoiceFromObject } from "../../model/invoice";
import * as firebase from "../../model/firebase";

import Alert from "@mui/material/Alert";
import useAsyncAction from "../../hooks/useAsyncAction";

const EditOrder = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [draft] = React.useState(() => invoiceFromObject(
    firebase.Invoices.find((item) => item.id === location.state)
  ));
  const invoice = React.useRef(draft);
  const { run, pending, error } = useAsyncAction("儲存失敗，請稍後再試。");

  const [info, setInfo] = React.useState(invoice.current.info);
  const [orders, setOrders] = React.useState(invoice.current.orders);
  const [discount, setDiscount] = React.useState(invoice.current.discount);
  const total = orders.reduce((sum, order) => sum + order.subtotal, 0) + discount;
  const finalpayment = total - info.deposit;
  const [open, setOpen] = React.useState(false);
  
  const handleSubmitClick = () => run(async () => {
    if (orders.some((item) => item.product.id === "")) {
      setOpen(true);
      return;
    }
    if (orders.length === 0) {
      setOpen(true);
      return;
    }
    const saved = invoiceFromObject({ ...invoice.current, info, orders, discount });
    if (!saved.id) {
      saved.no = firebase.LastInvoiceNO + 1;
      saved.submit();
    }
    if (!saved.doc) {
      await firebase.pushInvoiceToFirebase(saved);
    } else {
      await firebase.updateInvoiceToFirebase(saved, saved.doc);
    }
    navigate(-1);
  });

  const handleCancelClick = () => {
    navigate("/");
  };

  const handleReturnClick = () => {
    navigate(-1);
  };

  const handleClose = () => {
    setOpen(false);
  };

  if (location.pathname === "/edit/products") {
    return <ProductPicker menu={firebase.Menu} onCancel={() => navigate(-1)} onConfirm={(additions) => {
      setOrders((current) => mergeOrders(current, additions));
      navigate(-1);
    }} />;
  }

  return (
    <Box sx={{ m: 0 }}>
      {error && <Alert severity="error">{error}</Alert>}
              <Typography variant="h6" gutterBottom sx={{ m: 1 }}>
          {invoice.current.doc || "New"}
        </Typography>
        <EditInfo info={info} setInfo={setInfo} pending={pending}
          onAddProducts={() => navigate("/edit/products", { state: location.state })} />
        <OrderList orders={orders} setOrders={setOrders} />
        <TextField
          sx={{ width: 164, m: 1 }}
          id="textDiscount"
          label="折扣"
          variant="outlined"
          fullWidth
          value={discount}
          onChange={(e) => setDiscount(Math.abs(Number(e.target.value)) * -1 || 0)}
        />
        <Stack direction="row" spacing={1} sx={{ m: 1 }}>
          <Typography variant="h6" gutterBottom color={Colors.blue[500]} sx={{ width: 164 }}>
            訂單金額: {total}
          </Typography>
          <Typography variant="h6" gutterBottom color={Colors.red[500]} sx={{ width: 164 }}>
            餘款: {finalpayment}
          </Typography>
        </Stack>
        <Stack direction="row" spacing={1} sx={{ mb: 10 }}>
                    <div>
            <IconButton sx={{ m: 1 }} aria-label="return" color="primary" onClick={handleReturnClick} disabled={pending}>
              <KeyboardReturnIcon />
            </IconButton>
          </div>
          <div>
            <IconButton sx={{ m: 1 }} aria-label="cancel" color="error" onClick={handleCancelClick} disabled={pending}>
              <CloseIcon />
            </IconButton>
          </div>
          <div>
            <IconButton
              sx={{ m: 1, mx: 6 }}
              aria-label="submit"
              color="success"
              onClick={handleSubmitClick}
              disabled={pending}
            >
              <DoneIcon />
            </IconButton>
          </div>
                  </Stack>
      
      <Dialog
        open={open}
        onClose={handleClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">{"Error"}</DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">請至少新增一個品項，並確認所有品項已選擇</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} autoFocus>
            OK
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default EditOrder;

