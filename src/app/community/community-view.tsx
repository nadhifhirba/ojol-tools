'use client';

import { FormEvent, useRef, useState } from 'react';
import { SlipHead } from '@/components/slip-head';
import { tie } from '@/lib/format';
import { useOjolStore } from '@/lib/store';

const ROLES = ['Ojol motor', 'Driver mobil'];

export function CommunityView() {
  const { communityTips, waitingSpots, addCommunityTip, agreeTip, agreedTips: agreed } = useOjolStore();
  const [author, setAuthor] = useState('');
  const [role, setRole] = useState(ROLES[0]);
  const [location, setLocation] = useState('');
  const [content, setContent] = useState('');
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState('');
  const [writing, setWriting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  function openForm() {
    setWriting(true);
    window.requestAnimationFrame(() => formRef.current?.scrollIntoView({ block: 'start' }));
  }

  const problems = {
    author: !author.trim() ? 'Isi nama atau nama panggilan.' : author.trim().length > 30 ? 'Nama terlalu panjang, maksimal 30 huruf.' : '',
    location: !location.trim() ? 'Isi lokasi, contoh Gambir.' : '',
    content: !content.trim()
      ? 'Tulis isi catatan.'
      : content.trim().length < 20
        ? 'Terlalu pendek, tulis minimal 20 huruf.'
        : content.trim().length > 280
          ? 'Terlalu panjang, maksimal 280 huruf.'
          : '',
  };
  const reason = problems.author || problems.location || problems.content;
  const show = (key: keyof typeof problems) => (touched[key] ? problems[key] : '');
  const touch = (key: string) => setTouched((current) => ({ ...current, [key]: true }));

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (reason) return;

    addCommunityTip({
      author: author.trim(),
      role,
      location: location.trim(),
      content: content.trim(),
    });

    setSaved(`Catatan dari ${author.trim()} sudah masuk buku, paling atas. Hanya tersimpan di HP ini.`);
    setAuthor('');
    setRole(ROLES[0]);
    setLocation('');
    setContent('');
    setTouched({});
  }

  return (
    <>
      <SlipHead title="Buku catatan driver" note="Contoh bawaan dan catatanmu" />

      <section className="sheet sheet--top">
        <div className="notes">
          <h2 className="section-title">Catatan terbaru</h2>
          <p className="jump">
            <button type="button" className="press press--small jump__write" aria-controls="tulis" aria-expanded={writing} onClick={openForm}>
              Tulis catatan
            </button>
            <span className="jump__note">Terbaru di atas. Urutan waktu, bukan peringkat.</span>
          </p>
          <div className="notes__key">
            <p>
              <strong>Catatan bertanda Contoh</strong>: {tie('bawaan aplikasi beserta angka setujunya, sama di setiap HP.')}
            </p>
            <p>
              <strong>Catatanmu dan tanda setujumu</strong>: {tie('hanya tersimpan di HP ini. Belum ada yang terkirim ke driver lain.')}
            </p>
          </div>
          {communityTips.length > 0 ? (
            <ol className="notes__list">
              {communityTips.map((tip) => (
                <li className="note" key={tip.id}>
                  <p className="note__when">{tip.createdAt}</p>
                  <div className="note__body">
                    <p className="note__text">{tie(tip.content)}</p>
                    <p className="note__meta">
                      <strong>{tip.author}</strong>, {tip.role.toLowerCase()} di {tip.location}
                      <span className={tip.mine ? 'note__whose note__whose--mine' : 'note__whose'}>{tip.mine ? 'Catatanmu, di HP ini' : 'Contoh'}</span>
                    </p>
                    <button
                      type="button"
                      className="agree"
                      aria-pressed={agreed.includes(tip.id)}
                      onClick={() => agreeTip(tip.id)}
                    >
                      {agreed.includes(tip.id) ? 'Kamu setuju' : 'Setuju'}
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

        <form id="tulis" ref={formRef} className="entry entry--sticky" data-open={writing} onSubmit={handleSubmit} noValidate aria-labelledby="write-title">
          <div className="entry__head">
            <h2 id="write-title" className="section-title">
              Tulis catatan
            </h2>
            <button type="button" className="link entry__close" onClick={() => {
                setWriting(false);
                setTouched({});
              }}>
              Tutup
            </button>
          </div>
          <div className="field">
            <label className="label" htmlFor="note-author">
              Nama
            </label>
            <input
              id="note-author"
              className="input"
              name="nama"
              autoComplete="nickname"
              value={author}
              onChange={(event) => setAuthor(event.target.value)}
              onBlur={() => touch('author')}
              placeholder="Andi"
              aria-invalid={show('author') ? true : undefined}
              aria-describedby={show('author') ? 'note-author-error' : undefined}
            />
            {show('author') ? (
              <span className="error" id="note-author-error">
                {show('author')}
              </span>
            ) : null}
          </div>
          <div className="pair">
            <div className="field">
              <label className="label" htmlFor="note-role">
                Kendaraan
              </label>
              <select id="note-role" className="input input--select" name="peran" value={role} onChange={(event) => setRole(event.target.value)}>
                {ROLES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="label" htmlFor="note-place">
                Lokasi
              </label>
              <input
                id="note-place"
                className="input"
                name="lokasi"
                list="spot-names"
                autoComplete="off"
                value={location}
                placeholder="Gambir"
                onChange={(event) => setLocation(event.target.value)}
                onBlur={() => touch('location')}
                aria-invalid={show('location') ? true : undefined}
                aria-describedby={show('location') ? 'note-place-error' : undefined}
              />
              <datalist id="spot-names">
                {waitingSpots.map((spot) => (
                  <option key={spot.id} value={spot.name} />
                ))}
              </datalist>
            </div>
          </div>
          {show('location') ? (
            <p className="error" id="note-place-error">
              {show('location')}
            </p>
          ) : null}
          <div className="field">
            <label className="label" htmlFor="note-text">
              Isi catatan
            </label>
            <textarea
              id="note-text"
              className="input input--area"
              name="catatan"
              rows={5}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              onBlur={() => touch('content')}
              placeholder="Setelah hujan, pindah ke dekat stasiun. Order pendek lebih cepat muter."
              aria-invalid={show('content') ? true : undefined}
              aria-describedby={show('content') ? 'note-text-error' : 'note-count'}
            />
            {show('content') ? (
              <span className="error" id="note-text-error">
                {show('content')}
              </span>
            ) : (
              <span className="field__hint" id="note-count">
                {content.trim().length} dari 280 huruf
              </span>
            )}
          </div>
          <button className="press" type="submit" disabled={Boolean(reason)} aria-describedby="note-reason">
            Masukkan ke buku
          </button>
          <p className={saved ? 'status status--ok' : 'status'} id="note-reason" role="status">
            {saved || (reason ? `Belum bisa disimpan. ${reason}` : tie('Catatanmu hanya tersimpan di HP ini, tidak dibagikan ke driver lain.'))}
          </p>
        </form>
      </section>
    </>
  );
}
