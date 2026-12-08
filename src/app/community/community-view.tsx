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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!author.trim() || !content.trim()) {
      setError('Nama dan isi catatan perlu diisi dulu.');
      return;
    }

    addCommunityTip({
      author: author.trim(),
      role: role.trim() || 'Ojol motor',
      location: location.trim() || 'Jakarta',
      content: content.trim(),
    });

    setAuthor('');
    setRole('Ojol motor');
    setLocation('Jakarta');
    setContent('');
    setError('');
  }

  return (
    <div className="shell page">
      <div className="page-head">
        <h1 className="page-title">Catatan</h1>
        <p className="page-lede">
          Catatan singkat dari driver lain, dari soal jam ramai sampai cara jaga rating. Tambah punyamu,
          langsung nempel di papan di bawah.
        </p>
      </div>

      <div className="split split--even">
        <section className="sheet rise" aria-labelledby="write-title">
          <h2 id="write-title" className="block__title">
            Tulis catatan
          </h2>

          <form className="form" onSubmit={handleSubmit} noValidate>
            <div className="form__row">
              <label className="field">
                <span className="field__label">Nama</span>
                <input
                  className="input"
                  name="nama"
                  autoComplete="nickname"
                  value={author}
                  onChange={(event) => setAuthor(event.target.value)}
                  placeholder="Contoh: Andi"
                />
              </label>

              <label className="field">
                <span className="field__label">Peran</span>
                <input
                  className="input"
                  name="peran"
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                  placeholder="Ojol motor"
                />
              </label>
            </div>

            <label className="field">
              <span className="field__label">Lokasi</span>
              <input
                className="input"
                name="lokasi"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="Jakarta Selatan"
              />
            </label>

            <label className="field">
              <span className="field__label">Isi catatan</span>
              <textarea
                className="input"
                name="catatan"
                rows={5}
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder="Contoh: setelah hujan, pindah ke dekat stasiun. Order pendek lebih cepat muter."
              />
            </label>

            {error ? (
              <p className="form__alert" role="alert">
                {error}
              </p>
            ) : null}

            <div className="form__foot">
              <button className="btn" type="submit">
                Kirim catatan
              </button>
              <span className="form__hint">Tersimpan selama halaman belum dimuat ulang.</span>
            </div>
          </form>
        </section>

        <section className="sheet" aria-labelledby="board-title">
          <h2 id="board-title" className="block__title">
            Papan catatan
          </h2>
          <p className="block__lede">
            {communityTips.length} catatan terakhir, yang paling baru di atas.
          </p>

          <div className="notes">
            {communityTips.map((tip) => (
              <article className="note" key={ tip.id }>
                <div className="note__head">
                  <p className="note__meta">
                    <span className="note__author">{tip.author}</span>
                    <span>{tip.role}</span>
                    <span>{tip.location}</span>
                    <span>{tip.createdAt}</span>
                  </p>
                  <p className="note__likes">{tip.likes} suka</p>
                </div>
                <p className="note__text">{tip.content}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
