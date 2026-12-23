import '@fontsource/instrument-serif/400.css';
import '@fontsource-variable/instrument-sans';
import '@fontsource-variable/plus-jakarta-sans';
import './styles.css';
import { content } from './content';
import { renderPage } from './page';
import { initInteractions } from './interactions';
import { initMotion } from './motion';

document.documentElement.dataset.font = content.font;
document.querySelector<HTMLDivElement>('#app')!.innerHTML = renderPage(content);
initInteractions();
initMotion();
