import { html } from 'satori-html';

export interface OgImageText {
  title: string;
  description: string;
  website: string;
  date: string;
  fontFamily: string;
}

/** Builds the satori element tree of a post's Open Graph image. */
export function getOgImageMarkup({ title, description, website, date, fontFamily }: OgImageText) {
  return html`
    <div
      style="
      height: 100%;
      width: 100%;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background-color: #0d1117;
      color: #fff;
      font-family: ${fontFamily};
      padding: 40px;
      text-align: center;
    "
    >
      <div
        style="
        font-size: 64px;
        font-weight: 700;
        background-image: linear-gradient(to right, #c4b5fd, #a78bfa);
        background-clip: text;
        color: transparent;
        margin-bottom: 24px;
        line-height: 1.1;
      "
      >
        ${title}
      </div>

      <div style="font-size: 32px; color: #9ca3af;">${description}</div>

      <div
        style="
        display: flex;
        align-items: center;
        margin-top: 48px;
        font-size: 24px;
        color: #6b7280;
      "
      >
        <span style="margin-right: 16px;">${website}</span>
        <span>•</span>
        <span style="margin-left: 16px;">${date}</span>
      </div>
    </div>
  `;
}
