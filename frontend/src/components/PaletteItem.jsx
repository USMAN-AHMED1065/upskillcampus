import { useDraggable } from '@dnd-kit/core';

// one block type in the left list. It can be dragged onto the page,
// or just clicked to add it at the bottom.
export default function PaletteItem({ blockType, onAdd }) {
  const { attributes, listeners, setNodeRef } = useDraggable({
    id: 'palette-' + blockType.type,
    data: { fromPalette: true, blockType: blockType.type }
  });

  return (
    <button
      ref={setNodeRef}
      className="palette-item"
      onClick={() => onAdd(blockType.type)}
      {...attributes}
      {...listeners}
    >
      <span className="palette-name">{blockType.label}</span>
      <span className="palette-hint">{blockType.hint}</span>
    </button>
  );
}
