import { useEffect } from 'react';
import BlockView from '../components/BlockView.jsx';
import { SITE_NAME } from './helpers.js';

// draws a page that the owner designed
export default function PageContent({ page }) {
  useEffect(() => {
    document.title = page.title + ' | ' + SITE_NAME;
  }, [page]);

  return (
    <div className="site-page">
      {page.blocks.map((block) => (
        <BlockView key={block.id} block={block} />
      ))}
    </div>
  );
}
