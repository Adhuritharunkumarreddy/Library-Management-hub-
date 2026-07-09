import React, { useState } from "react";
import { coverUrl, paletteFor } from "../../lib/constants.js";

export default function BookCover({ book, size = "normal" }) {
  const [broken, setBroken] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const { from, to } = paletteFor(book.category || book.title);

  if (broken) {
    return (
      <div
        className={`book-cover cover-fallback cover-${size}`}
        style={{ background: `linear-gradient(155deg, ${from}, ${to})` }}
      >
        <span className="cover-fallback-mono">
          {book.title
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((w) => w[0])
            .join("")
            .toUpperCase()}
        </span>
      </div>
    );
  }

  return (
    <div className={`book-cover cover-${size} ${loaded ? "" : "cover-loading"}`}>
      <img
        src={coverUrl(book.isbn)}
        alt={`Cover of ${book.title}`}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => setBroken(true)}
      />
    </div>
  );
}
