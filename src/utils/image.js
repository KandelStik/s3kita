export const placeholderPhoto = (startColor, endColor) =>
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${startColor}"/><stop offset="1" stop-color="${endColor}"/></linearGradient></defs><rect width="320" height="240" fill="url(#g)"/><g transform="translate(130 78) scale(2.5)" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity=".92"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></g><text x="160" y="170" font-size="16" fill="#fff" text-anchor="middle" font-family="sans-serif">Foto placeholder</text></svg>`,
  );

export const readImageFile = (f, cb) => {
  if (!f) {
    return;
  }

  const R = new FileReader();

  R.onload = () => {
    const im = new Image();

    im.onload = () => {
      const s = Math.min(1, 640 / im.width);
      const c = document.createElement('canvas');

      c.width = im.width * s;
      c.height = im.height * s;
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      cb(c.toDataURL('image/jpeg', 0.6));
    };

    im.src = R.result;
  };

  R.readAsDataURL(f);
};
