// A print colour that is a pride-flag gradient (Unicorn Boots, theme v54; Greg, 17 Nov 2026: "229. no, they should be
// able to choose whether the gradient runs top to bottom or left to right."; "230. yes": same price, named on the
// order). A one-colour design is printed in the flag's colours, blending from stripe to stripe across the artwork.
//
// The print link carries the colours themselves, so nothing has to know a shop's list of flags:
//   g:  ['#5BCEFA', '#F5A9B8', '#FFFFFF', '#F5A9B8', '#5BCEFA']   the flag's stripes, in its own order (2 to 12)
//   gn: 'Trans'                                                   its name, for the file's name and the label
//   d:  'h'                                                       left to right; left out: top to bottom
// The same rules as the website's own page (themes: assets/cc-shirt-ink.js, gjob and gfill), kept in step by hand.
export const DIRECTIONS = { v: 'top to bottom', h: 'left to right' };

const hexOf = (v) => {
  let s = String(v == null ? '' : v).trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(s)) s = s.replace(/./g, (c) => c + c);
  return /^[0-9a-f]{6}$/i.test(s) ? `#${s.toUpperCase()}` : null;
};

// a job's gradient -> null (the job asks for none) | { name, colours, dir } | { bad: true } (it asks for one that
// cannot be read: the print must stop, never come out in some other colour)
export function jobGradient(job) {
  if (!job || job.g === undefined || job.g === null) return null;
  if (!Array.isArray(job.g)) return { bad: true };
  const colours = job.g.map(hexOf);
  if (colours.length < 2 || colours.length > 12 || !colours.every(Boolean)) return { bad: true };
  const name = String(job.gn == null ? '' : job.gn).replace(/[^A-Za-z0-9' -]/g, '').trim().slice(0, 40) || 'Flag';
  return { name, colours, dir: job.d === 'h' ? 'h' : 'v' };
}

// each stripe's own colour at its middle, blending into the next: [[0..1, '#RRGGBB'], ...]
export const gradientStops = (colours) => colours.map((c, i) => [(i + 0.5) / colours.length, c]);

// the fill for a canvas w x h that holds the artwork and nothing else (so the flag runs across the artwork itself)
export function gradientFill(ctx, grad, w, h) {
  const g = grad.dir === 'h' ? ctx.createLinearGradient(0, 0, w, 0) : ctx.createLinearGradient(0, 0, 0, h);
  for (const [at, colour] of gradientStops(grad.colours)) g.addColorStop(at, colour);
  return g;
}

// "Trans gradient top to bottom": what a print file is called, where a plain colour's name would be
export const gradientLabel = (grad) => `${grad.name} gradient ${DIRECTIONS[grad.dir] || DIRECTIONS.v}`;
