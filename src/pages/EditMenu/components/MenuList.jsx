import * as React from "react";
import MenuRow from "./MenuRow";
import { Box, IconButton, Paper, Typography } from "@mui/material";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import { DndContext, DragOverlay, MouseSensor, TouchSensor, KeyboardSensor, closestCenter, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, useSortable, arrayMove, verticalListSortingStrategy, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const verticalOnly = ({ transform }) => ({ ...transform, x: 0 });

function SortableMenuRow({ product, disabled, editingDisabled, ...props }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: product.id, disabled });
  return <Box role="listitem" ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }}
    sx={{ display: "grid", gridTemplateColumns: { xs: "28px minmax(0, 1fr)", sm: "44px minmax(0, 1fr)" },
      alignItems: "center", columnGap: { xs: 0.25, sm: 1 }, m: { xs: 0.5, sm: 1 }, px: { xs: 0.5, sm: 1 }, py: 1.5,
      border: 1, borderColor: isDragging ? "primary.main" : "divider", borderRadius: 1, opacity: isDragging ? 0.4 : 1 }}>
    <IconButton ref={setActivatorNodeRef} {...attributes} {...listeners} disabled={disabled}
      aria-label={`拖曳排序 ${product.name || "未命名品項"}`} title="長按並上下拖曳排序；鍵盤可按空白鍵後使用方向鍵"
      sx={{ width: { xs: 28, sm: 44 }, height: 40, p: 0, cursor: isDragging ? "grabbing" : "grab", touchAction: "manipulation", userSelect: "none", WebkitTouchCallout: "none",
        "& .MuiSvgIcon-root": { fontSize: { xs: 20, sm: 24 } } }}>
      <DragIndicatorIcon />
    </IconButton>
    <MenuRow product={product} {...props} disabled={editingDisabled} />
  </Box>;
}

const MenuList = ({ menuProducts, setMenuProducts, disabled = false, onSortingChange }) => {
  const groupListId = React.useId();
  const [activeId, setActiveId] = React.useState(null);
  const activeProduct = menuProducts.find((item) => item.id === activeId);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const finish = () => { setActiveId(null); onSortingChange?.(false); };
  const handleDragEnd = ({ active, over }) => {
    finish();
    if (disabled || !over || active.id === over.id) return;
    setMenuProducts((products) => {
      const from = products.findIndex((item) => item.id === active.id);
      const to = products.findIndex((item) => item.id === over.id);
      return from < 0 || to < 0 ? products : arrayMove(products, from, to);
    });
  };
  const nameOf = (id) => menuProducts.find((item) => item.id === id)?.name || "未命名品項";
  const groups = [...new Set(menuProducts.map((item) => item.group?.trim()).filter(Boolean))];
  return (
    <div role="list" aria-label="菜單品項">
      <datalist id={groupListId}>{groups.map((group) => <option key={group} value={group} />)}</datalist>
      <DndContext sensors={sensors} collisionDetection={closestCenter} modifiers={[verticalOnly]}
        onDragStart={({ active }) => { setActiveId(active.id); onSortingChange?.(true); }}
        onDragEnd={handleDragEnd} onDragCancel={finish}
        accessibility={{
          screenReaderInstructions: { draggable: "按空白鍵開始排序，使用上下方向鍵移動，按空白鍵確認，或按 Escape 取消。" },
          announcements: {
            onDragStart: ({ active }) => `已選取 ${nameOf(active.id)}，開始排序。`,
            onDragOver: ({ over }) => over ? `目前位置：第 ${menuProducts.findIndex((item) => item.id === over.id) + 1} 項。` : "已離開列表。",
            onDragEnd: ({ active, over }) => over ? `${nameOf(active.id)} 已放到第 ${menuProducts.findIndex((item) => item.id === over.id) + 1} 項，儲存後生效。` : "排序已取消。",
            onDragCancel: () => "排序已取消，保留原順序。",
          },
        }}>
        <SortableContext items={menuProducts.map((item) => item.id)} strategy={verticalListSortingStrategy}>
          {menuProducts.map((item) => <SortableMenuRow key={item.id} product={item} setMenuProducts={setMenuProducts}
            groupListId={groupListId} disabled={disabled || menuProducts.length < 2} editingDisabled={disabled || activeId !== null} />)}
        </SortableContext>
        <DragOverlay dropAnimation={null}>
          {activeProduct && <Paper elevation={6} sx={{ p: 2, display: "flex", alignItems: "center", gap: 1, border: 1, borderColor: "primary.main" }}>
            <DragIndicatorIcon color="primary" /><Typography>{activeProduct.name || "未命名品項"}</Typography>
          </Paper>}
        </DragOverlay>
      </DndContext>
    </div>
  );
};

export default MenuList;

