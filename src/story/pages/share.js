import { $, SPRING, animate } from '../../lib/dom.js';
import { drawCard } from '../../art/card.js';
import { ART } from '../../art/characters.js';
import { attachment, githubAge } from '../../data/love.js';
import { state } from '../../state.js';
import { go } from '../../setup/travel.js';
import { FACES } from './reveal.js';

export function share(year) {
  const [who] = year.scores[0];
  const years = githubAge(year);
  const love = attachment(year);
  const word = (n, one) => (n === 1 ? one : one + 's');
  const tags = [
    [year.gap.days, 'days gone'],
    [year.commits.length, word(year.commits.length, 'commit')],
    [year.projects.length, word(year.projects.length, 'project')],
    years ? [years, 'GitHub age'] : [year.streak, 'day streak'],
  ];
  return {
    key: 'share',
    bg: '#FFE9E2',
    ink: '#14100F',
    html: `
      <div class="cov">
        <div>
          <h2>That was your 2026.</h2>
          <p class="sub">Hold the picture to save it. On a computer, right-click it. Your project names aren't on it.</p>
          <div class="row">
            <button type="button" class="act size">Show LinkedIn size</button>
            <button type="button" class="line again">Start again</button>
            ${state.demo ? '<a class="line" href="/valerie">Read my therapy notes</a>' : ''}
          </div>
        </div>
        <img class="card" alt="${who}, your 2026 and your attachment style">
      </div>`,
    async enter(el) {
      const card = $('.card', el);
      let story = true;
      const draw = async () => {
        card.src = await drawCard({
          who,
          style: love.name,
          lines: [love.red, love.green],
          art: ART[FACES[who]],
          tags,
          login: state.data.login,
          tall: story,
        });
        const land = [
          { transform: 'translateY(40px) rotate(5deg)', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ];
        animate(card, land, 340, SPRING);
      };
      $('.size', el).onclick = (e) => {
        story = !story;
        e.target.textContent = story ? 'Show LinkedIn size' : 'Show story size';
        draw();
      };
      $('.again', el).onclick = (e) => go('door', e);
      await draw();
    },
  };
}
