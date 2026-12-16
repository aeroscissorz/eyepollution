import { copy } from '../content/copy';
import { note } from '../lib/collage';
import { esc, fromHtml } from '../lib/dom';

const f = copy.footer;

export function renderFooter(): HTMLElement {
  // "Ain't nobody reading all that garbage!" -> last word gets the orange poster treatment.
  const i = f.shout.lastIndexOf(' ');
  const shout = i < 0 ? esc(f.shout) : `${esc(f.shout.slice(0, i))} <span class="footer__shout-word">${esc(f.shout.slice(i + 1))}</span>`;
  return fromHtml(`
    <footer class="footer" id="footer">
      <div class="footer__banner">
        <p class="footer__shout">${shout}</p>
      </div>
      <div class="footer__inner">
        ${note('printed on 100% recycled eyeballs', 'footer__note')}
        <ul class="footer__bar">
          ${f.infoBar.map((item) => `<li>${esc(item)}</li>`).join('')}
        </ul>
        <p class="footer__privacy">${esc(f.privacy)}</p>
        <p class="footer__credit">${esc(f.credit)}</p>
      </div>
    </footer>
  `);
}
