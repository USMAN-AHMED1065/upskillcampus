import { useEffect, useRef } from 'react';

// a small text editor with headings, bold, italic, underline, list, link and image buttons.
// It is used for the text blocks of a page and for the blog posts.
export default function RichTextBlock({ value, onChange, tall }) {
  const editorRef = useRef(null);

  // the starting text is put in once, after that the browser handles the typing
  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = value;
    }
  }, []);

  function runCommand(command, argument) {
    document.execCommand(command, false, argument);
    onChange(editorRef.current.innerHTML);
    editorRef.current.focus();
  }

  function addLink() {
    const url = window.prompt('Link address (start with https://)');
    if (url) {
      runCommand('createLink', url);
    }
  }

  function addImage() {
    const url = window.prompt('Image link (start with https://)');
    if (url) {
      runCommand('insertImage', url);
    }
  }

  // onMouseDown + preventDefault keeps the selected text selected when a button is clicked
  function toolButton(label, title, action, extraClass) {
    return (
      <button
        type="button"
        title={title}
        className={'tool-btn ' + (extraClass || '')}
        onMouseDown={(e) => { e.preventDefault(); action(); }}
      >
        {label}
      </button>
    );
  }

  return (
    <div className="rich-box">
      <div className="rich-toolbar">
        {toolButton('H2', 'Big heading', () => runCommand('formatBlock', 'h2'))}
        {toolButton('H3', 'Small heading', () => runCommand('formatBlock', 'h3'))}
        {toolButton('¶', 'Normal text', () => runCommand('formatBlock', 'p'))}
        {toolButton('B', 'Bold', () => runCommand('bold'), 'tool-bold')}
        {toolButton('I', 'Italic', () => runCommand('italic'), 'tool-italic')}
        {toolButton('U', 'Underline', () => runCommand('underline'), 'tool-underline')}
        {toolButton('• List', 'Bullet list', () => runCommand('insertUnorderedList'))}
        {toolButton('Link', 'Add a link', addLink)}
        {toolButton('Image', 'Add an image', addImage)}
      </div>
      <div
        ref={editorRef}
        className={'rich-area' + (tall ? ' rich-area-tall' : '')}
        contentEditable
        suppressContentEditableWarning
        onInput={() => onChange(editorRef.current.innerHTML)}
      />
    </div>
  );
}
