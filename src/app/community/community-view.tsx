'use client';

import { FormEvent, useState } from 'react';
import { SlipFoot, SlipHead } from '@/components/slip-head';
import { useOjolStore } from '@/lib/store';

export function CommunityView() {
  const { communityTips, addCommunityTip, agreeTip } = useOjolStore();
  const [agreed, setAgreed] = useState<string[]>([]);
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

    setSaved(`Catatan dari ${author.trim()} sudah masuk buku, paling atas.`);
    setAuthor('');
    setRole('Ojol motor');
    setLocation('Jakarta');
    setContent('');
    setError('');
  }

  return (
    <>
      <SlipHead
        title="Buku catatan driver"
        mark="Buku di HP ini"
      />

      <section className="sheet sheet--top">
        <div className="notes">
          <h2 className="section-title">Catatan masuk</h2>
          {communityTips.length > 0 ? (
            <ol className="notes__list">
              {communityTips.map((tip, index) => (
                <li className="note" key={tip.id}>
                  <span className="note__no">{String(communityTips.length - index).padStart(2, '0')}</span>
                  <div className="note__body">
                    <p className="note__text">{tip.content}</p>
                    <p className="note__meta">
                      <strong>{tip.author}</strong>, {tip.role.toLowerCase()} di {tip.location}. <span className="nowrap">{tip.createdAt}.</span>
                    </p>
                    <button
                      type="button"
                      className="agree"
                      aria-pressed={agreed.includes(tip.id)}
                      onClick={() => {
                        if (agreed.includes(tip.id)) return;
                        agreeTip(tip.id);
                        setAgreed((current) => [...current, tip.id]);
                      }}
                    >
                      {agreed.includes(tip.id) ? 'Sudah setuju' : 'Setuju'}
                      <span className="agree__n">{tip.likes}</span>
                    </button>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="empty">Buku masih kosong. Tulis catatan pertama di kolom isian.</p>
          )}
        </div>

        <form className="entry entry--sticky" onSubmit={handleSubmit} noValidate aria-labelledby="write-title">
          <h2 id="write-title" className="section-title">
            Tulis catatan
          </h2>
          <label className="field" htmlFor="note-author">
            <span className="label">Nama</span>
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
          <div className="pair">
            <label className="field" htmlFor="note-role">
              <span className="label">Kendaraan</span>
              <input id="note-role" className="input" name="peran" value={role} onChange={(event) => setRole(event.target.value)} />
            </label>
            <label className="field" htmlFor="note-place">
              <span className="label">Lokasi</span>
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
            <span className="label">Isi catatan</span>
            <textarea
              id="note-text"
              className="input input--area"
              name="catatan"
              rows={5}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Setelah hujan, pindah ke dekat stasiun. Order pendek lebih cepat muter."
              aria-invalid={error && !content.trim() ? true : undefined}
            />
          </label>
          {error ? (
            <p className="error" role="alert">
              {error}
            </p>
          ) : null}
          <button className="press" type="submit">
            Masukkan ke buku
          </button>
          <p className={saved ? 'status status--ok' : 'status'} role="status">
            {saved || 'Buku ini hanya tersimpan di HP ini, tidak dibagikan ke driver lain.'}
          </p>
        </form>
      </section>
      <SlipFoot label="Jumlah catatan" value={String(communityTips.length)} />
    </>
  );
}
