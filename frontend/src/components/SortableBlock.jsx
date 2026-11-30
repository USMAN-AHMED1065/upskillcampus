import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import RichTextBlock from './RichTextBlock.jsx';
import { getBlockLabel } from '../blockTypes.js';

// one block on the canvas. It can be dragged up and down using the handle.
export default function SortableBlock({ block, onChange, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.key
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1
  };

  return (
    <div ref={setNodeRef} style={style} className="block-card">
      <div className="block-header">
        <button className="drag-handle" title="Drag to move" {...attributes} {...listeners}>
          ⋮⋮
        </button>
        <span className="block-label">{getBlockLabel(block.blockType)}</span>
        <button className="block-delete" title="Remove block" onClick={onDelete}>✕</button>
      </div>

      <div className="block-body">
        <BlockEditor block={block} onChange={onChange} />
      </div>
    </div>
  );
}

// the editing area is different for each type of block
function BlockEditor({ block, onChange }) {
  switch (block.blockType) {
    case 'HEADING':
      return (
        <input
          className="heading-input"
          value={block.content}
          placeholder="Type the heading"
          onChange={(e) => onChange(e.target.value)}
        />
      );

    case 'TEXT':
      return <RichTextBlock value={block.content} onChange={onChange} />;

    case 'IMAGE':
      return (
        <div>
          <input
            value={block.content}
            placeholder="Paste the image link, for example https://..."
            onChange={(e) => onChange(e.target.value)}
          />
          {block.content && <img className="image-preview" src={block.content} alt="" />}
        </div>
      );

    case 'POST_LIST':
      return (
        <label className="inline-field">
          Number of latest posts to show
          <input
            type="number"
            min="1"
            max="20"
            value={block.content}
            onChange={(e) => onChange(e.target.value)}
          />
        </label>
      );

    case 'DIVIDER':
      return <hr className="view-divider" />;

    default:
      return null;
  }
}
