// the kinds of blocks the owner can drag onto a page

export const BLOCK_TYPES = [
  { type: 'HEADING', label: 'Heading', hint: 'A title for a section', defaultContent: 'New heading' },
  { type: 'TEXT', label: 'Text', hint: 'A paragraph with formatting', defaultContent: '<p>Write something here...</p>' },
  { type: 'IMAGE', label: 'Image', hint: 'A picture from a web link', defaultContent: '' },
  { type: 'POST_LIST', label: 'Latest posts', hint: 'Shows your newest blog posts', defaultContent: '5' },
  { type: 'DIVIDER', label: 'Divider', hint: 'A line between sections', defaultContent: '' }
];

export function getBlockLabel(type) {
  const found = BLOCK_TYPES.find((b) => b.type === type);
  return found ? found.label : type;
}

// every block on the screen gets its own key so React and the drag and drop can track it
let keyCounter = 0;
export function newKey() {
  keyCounter++;
  return 'block-' + Date.now() + '-' + keyCounter;
}

export function makeBlock(type) {
  const info = BLOCK_TYPES.find((b) => b.type === type);
  return {
    key: newKey(),
    blockType: type,
    content: info ? info.defaultContent : ''
  };
}
