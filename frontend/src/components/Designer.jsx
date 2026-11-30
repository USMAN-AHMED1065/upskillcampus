import { useEffect, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  closestCenter,
  useDroppable,
  useSensor,
  useSensors
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import { getPage, updatePage } from '../api.js';
import { BLOCK_TYPES, getBlockLabel, makeBlock, newKey } from '../blockTypes.js';
import PaletteItem from './PaletteItem.jsx';
import SortableBlock from './SortableBlock.jsx';
import BlockView from './BlockView.jsx';

// the thing we compare to know if there are unsaved changes
function makeSnapshot(title, published, blocks) {
  return JSON.stringify({
    title,
    published,
    blocks: blocks.map((b) => ({ blockType: b.blockType, content: b.content }))
  });
}

function blocksFromServer(serverBlocks) {
  return serverBlocks.map((b) => ({ key: newKey(), blockType: b.blockType, content: b.content }));
}

// the area where blocks are dropped. It is a droppable so an empty page can also receive blocks.
function Canvas({ children, isEmpty }) {
  const { setNodeRef, isOver } = useDroppable({ id: 'canvas' });

  return (
    <div ref={setNodeRef} className={'canvas' + (isOver ? ' canvas-over' : '')}>
      {isEmpty ? (
        <div className="canvas-empty">Drag a block here from the left, or click one to add it</div>
      ) : (
        children
      )}
    </div>
  );
}

export default function Designer({ pageId, onBack }) {
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [published, setPublished] = useState(false);
  const [blocks, setBlocks] = useState([]);
  const [savedSnapshot, setSavedSnapshot] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [previewMode, setPreviewMode] = useState(false);
  const [draggedLabel, setDraggedLabel] = useState(null);

  // the distance means a simple click is a click, and only a real drag starts dragging
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function applyPageData(page) {
    const loadedBlocks = blocksFromServer(page.blocks);
    setTitle(page.title);
    setSlug(page.slug);
    setPublished(page.published);
    setBlocks(loadedBlocks);
    setSavedSnapshot(makeSnapshot(page.title, page.published, loadedBlocks));
  }

  useEffect(() => {
    getPage(pageId)
      .then((page) => {
        applyPageData(page);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [pageId]);

  const hasUnsavedChanges = !loading && makeSnapshot(title, published, blocks) !== savedSnapshot;

  async function handleSave() {
    setError('');
    setMessage('');
    setSaving(true);

    try {
      const saved = await updatePage(pageId, {
        title,
        published,
        blocks: blocks.map((b) => ({ blockType: b.blockType, content: b.content }))
      });
      // we show what the server really saved (for example text cleaned by the server)
      applyPageData(saved);
      setMessage('Saved');
    } catch (err) {
      setError(err.message);
    }
    setSaving(false);
  }

  function handleBack() {
    if (hasUnsavedChanges && !window.confirm('You have unsaved changes. Leave without saving?')) {
      return;
    }
    onBack();
  }

  function addBlockAtEnd(blockType) {
    setBlocks([...blocks, makeBlock(blockType)]);
  }

  function changeBlockContent(key, newContent) {
    setBlocks((current) => current.map((b) => (b.key === key ? { ...b, content: newContent } : b)));
  }

  function deleteBlock(key) {
    setBlocks((current) => current.filter((b) => b.key !== key));
  }

  function handleDragStart(event) {
    const data = event.active.data.current;
    if (data && data.fromPalette) {
      setDraggedLabel(getBlockLabel(data.blockType));
    } else {
      const block = blocks.find((b) => b.key === event.active.id);
      setDraggedLabel(block ? getBlockLabel(block.blockType) : null);
    }
  }

  function handleDragEnd(event) {
    setDraggedLabel(null);
    const { active, over } = event;
    if (!over) return;

    const data = active.data.current;
    const overIndex = blocks.findIndex((b) => b.key === over.id);

    if (data && data.fromPalette) {
      // a new block dropped from the left list: put it before the block it was dropped on,
      // or at the end if it was dropped on the empty part of the page
      const newBlock = makeBlock(data.blockType);
      const insertAt = overIndex === -1 ? blocks.length : overIndex;
      setBlocks([...blocks.slice(0, insertAt), newBlock, ...blocks.slice(insertAt)]);
      return;
    }

    // an existing block moved to a new place
    const oldIndex = blocks.findIndex((b) => b.key === active.id);
    if (overIndex !== -1 && oldIndex !== overIndex) {
      setBlocks(arrayMove(blocks, oldIndex, overIndex));
    }
  }

  if (loading) {
    return <div className="container"><p className="muted">Loading page...</p></div>;
  }

  return (
    <div className="designer">
      <div className="designer-bar">
        <button className="btn btn-light" onClick={handleBack}>← All pages</button>

        <input
          className="title-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Page title"
        />

        <div className="designer-actions">
          {hasUnsavedChanges && <span className="unsaved">Unsaved changes</span>}
          {!hasUnsavedChanges && message && <span className="saved-note">{message}</span>}

          {published && !hasUnsavedChanges && (
            <a className="btn btn-light" href={slug === 'home' ? '/' : '/' + slug} target="_blank" rel="noreferrer">
              View live
            </a>
          )}

          <label className="switch-label">
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
            Published
          </label>

          <button className="btn btn-light" onClick={() => setPreviewMode(!previewMode)}>
            {previewMode ? 'Back to editing' : 'Preview'}
          </button>

          <button className="btn btn-primary" onClick={handleSave} disabled={saving || !hasUnsavedChanges}>
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>

      {error && <div className="error-box designer-error">{error}</div>}

      {previewMode ? (
        <div className="preview-wrap">
          <div className="preview-page">
            <div className="muted small preview-note">Preview of /{slug}</div>
            {blocks.length === 0 && <div className="view-missing">This page has no blocks yet</div>}
            {blocks.map((block) => (
              <BlockView key={block.key} block={block} linkPosts={false} />
            ))}
          </div>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setDraggedLabel(null)}
        >
          <div className="designer-body">
            <aside className="palette">
              <h3>Blocks</h3>
              <p className="muted small">Drag a block onto the page, or click it.</p>
              {BLOCK_TYPES.map((blockType) => (
                <PaletteItem key={blockType.type} blockType={blockType} onAdd={addBlockAtEnd} />
              ))}
            </aside>

            <section className="canvas-wrap">
              <Canvas isEmpty={blocks.length === 0}>
                <SortableContext items={blocks.map((b) => b.key)} strategy={verticalListSortingStrategy}>
                  {blocks.map((block) => (
                    <SortableBlock
                      key={block.key}
                      block={block}
                      onChange={(newContent) => changeBlockContent(block.key, newContent)}
                      onDelete={() => deleteBlock(block.key)}
                    />
                  ))}
                </SortableContext>
              </Canvas>
            </section>
          </div>

          <DragOverlay>
            {draggedLabel ? <div className="drag-ghost">{draggedLabel}</div> : null}
          </DragOverlay>
        </DndContext>
      )}
    </div>
  );
}
