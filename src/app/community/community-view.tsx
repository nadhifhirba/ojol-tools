'use client';

import { FormEvent, useState } from 'react';
import { useOjolStore } from '@/lib/store';

export function CommunityView() {
  const { communityTips, addCommunityTip } = useOjolStore();
  const [author, setAuthor] = useState('');
  const [role, setRole] = useState('Ojol motor');
  const [location, setLocation] = useState('Jakarta');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!author.trim() || !content.trim()) {
      setError('Nama dan isi catatan perlu diisi dulu.');
      setSaved('');
      return;
    }

    addCommunityTip({
      author: author.trim(),
      role: role.trim() || 'Ojol motor',
      location: location.trim() || 'Jakarta',
      content: content.trim(),
    });

    setSaved(`Catatan dari ${author.trim()} sudah tertempel di papan, paling atas.`);
    setAuthor('');
    setRole('Ojol motor');
    setLocation('Jakarta');
    setContent('');
    setError('');
  }

  return (
    <div className="shell page">
      <div className="slip">
        <header className="slip__head">
          <div>
            <h1 className="page-title">Catatan driver</h1>
            <p className="slip__week">{communityTips.length} catatan di papan, yang terbaru di atas.</p>
          </div>
        </header>

        <div className="slip__body slip__body--board">
          <form className="slip__form" onSubmit={handleSubmit} noValidate aria-labelledby="write-title">
            <h2 id="write-title" className="block__title">
              Tulis catatan
            </h2>

            <label className="field" htmlFor="note-author">
              <span className="field__label">Nama</span>
              <input
                id="note-author"
                className="input"
                name="nama"
                autoComplete="nickname"
                value={author}
                onChange={(event) => setAuthor(event.target.value)}
                placeholder="Andi"
                aria-invalid={error && !author.trim() ? true : undefined}
              />
            </label>

            <div className="form__row">
              <label className="field" htmlFor="note-role">
                <span className="field__label">Peran</span>
                <input
                  id="note-role"
                  className="input"
                  name="peran"
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                />
              </label>
              <label className="field" htmlFor="note-place">
                <span className="field__label">Lokasi</span>
                <input
                  id="note-place"
                  className="input"
                  name="lokasi"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                />
              </label>
            </div>

            <label className="field" htmlFor="note-text">
              <span className="field__label">Isi catatan</span>
              <textarea
                id="note-text"
                className="input"
                name="catatan"
                rows={5}
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder="Setelah hujan, pindah ke dekat stasiun. Order pendek lebih cepat muter."
                aria-invalid={error && !content.trim() ? true : undefined}
              />
            </label>

            {error ? (
              <p className="field__error" role="alert">
                {error}
              </p>
            ) : null}

            <button className="btn btn--wide btn--big" type="submit">
              Tempel catatan
            </button>
            <p className={saved ? 'form__status form__status--ok' : 'form__status'} role="status">
              {saved || 'Catatan tersimpan di browser ini.'}
            </p>
          </form>

          <section className="slip__table" aria-labelledby="board-title">
            <h2 id="board-title" className="block__title">
              Papan catatan
            </h2>
            {communityTips.length > 0 ? (
              <div className="notes">
                {communityTips.map((tip) => (
                  <article className="note" key={tip.id}>
                    <div className="note__head">
                      <p className="note__meta">
                        <span className="note__author">{tip.author}</span>
                        <span>
                          {tip.role}, {tip.location}
                        </span>
                        <span>{tip.createdAt}</span>
                      </p>
                      <p className="note__likes">{tip.likes} suka</p>
                    </div>
                    <p className="note__text">{tip.content}</p>
                  </article>
                ))}
              </div>
            ) : (
              <p className="empty">Papan masih kosong. Tulis catatan pertama di kolom kiri.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
