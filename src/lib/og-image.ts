export interface OgImageText {
  title: string;
  description: string;
  website: string;
  date: string;
  fontFamily: string;
  colors: { background: string; title: [string, string]; text: string; muted: string };
}

interface OgElement {
  type: string;
  props: { style?: Record<string, string>; children: string | OgElement[] };
}

// Text is passed to satori as plain strings, never parsed as HTML, so characters such as & and <
// are drawn as written.
function element(
  type: string,
  style: Record<string, string>,
  children: string | OgElement[]
): OgElement {
  return { type, props: { style, children } };
}

/** Builds the satori element tree of a post's Open Graph image. */
export function getOgImageMarkup({
  title,
  description,
  website,
  date,
  fontFamily,
  colors,
}: OgImageText): OgElement {
  return element(
    'div',
    { display: 'flex', flexDirection: 'column', width: '100%', height: '100%' },
    [
      element(
        'div',
        {
          height: '100%',
          width: '100%',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.background,
          color: '#fff',
          fontFamily,
          padding: '40px',
          textAlign: 'center',
        },
        [
          element(
            'div',
            {
              fontSize: '64px',
              fontWeight: '700',
              backgroundImage: `linear-gradient(to right, ${colors.title[0]}, ${colors.title[1]})`,
              backgroundClip: 'text',
              color: 'transparent',
              marginBottom: '24px',
              lineHeight: '1.1',
            },
            title
          ),
          element('div', { fontSize: '32px', color: colors.text }, description),
          element(
            'div',
            {
              display: 'flex',
              alignItems: 'center',
              marginTop: '48px',
              fontSize: '24px',
              color: colors.muted,
            },
            [
              element('span', { marginRight: '16px' }, website),
              element('span', {}, '•'),
              element('span', { marginLeft: '16px' }, date),
            ]
          ),
        ]
      ),
    ]
  );
}
