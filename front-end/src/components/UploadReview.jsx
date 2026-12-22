import React, { useEffect, useId, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { describeDocument, isMarkdown, parseMarkdown } from '../services/knowledge.js';
import { findSectionByName, sectionOf, UNSORTED } from '../services/sections.js';

const NEW_SECTION = '__new__';

function initialRow(doc, sections, existing) {
  const info = describeDocument(doc);
  const category = isMarkdown(doc.name) ? (parseMarkdown(doc.text || '').meta.category || '').trim() : '';
  const match = category ? findSectionByName(sections, category) : null;
  const duplicate = existing.find(d => d.name.toLowerCase() === doc.name.toLowerCase());
  return {
    doc,
    title: info.title,
    summary: info.summary,
    section: match ? match.id : category ? NEW_SECTION : UNSORTED,
    newName: match ? '' : category,
    duplicate: duplicate ? { id: duplicate.id, title: describeDocument(duplicate).title, section: sectionOf(sections, duplicate.id)?.name ?? 'Unsorted' } : null,
    replace: !!duplicate,
  };
}

export default function UploadReview({ closing = false, docs, failed, sections, existing = [], onPublish, onCancel }) {
  const [rows, setRows] = useState(() => docs.map(doc => initialRow(doc, sections, existing)));
  const [error, setError] = useState('');
  const firstRef = useRef(null);
  const titleId = useId();

  useEffect(() => { firstRef.current?.focus(); }, []);
  useEffect(() => {
    function onKey(event) { if (event.key === 'Escape') onCancel(); }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  const update = (id, patch) => setRows(list => list.map(r => r.doc.id === id ? { ...r, ...patch } : r));
  const remove = id => setRows(list => list.filter(r => r.doc.id !== id));

  function publish(event) {
    event.preventDefault();
    const missing = rows.find(r => !r.replace && r.section === NEW_SECTION && !r.newName.trim());
    if (missing) {
      setError('Enter a name for the new section for ' + missing.doc.name + '.');
      return;
    }
    onPublish(rows.map(r => ({
      doc: r.doc, title: r.title, summary: r.summary,
      sectionId: r.section === NEW_SECTION ? null : r.section,
      newName: r.section === NEW_SECTION ? r.newName.trim() : '',
      replaceId: r.replace ? r.duplicate.id : null,
    })));
  }

  const named = sections.filter(s => s.id !== UNSORTED);

  return <div className={'overlay review-overlay' + (closing ? ' closing' : '')} onMouseDown={event => { if (event.target === event.currentTarget) onCancel(); }}>
    <form className="review-window" role="dialog" aria-modal="true" aria-labelledby={titleId} onSubmit={publish}>
      <div className="review-head">
        <div><div className="eyebrow">UPLOAD REVIEW</div><h2 id={titleId}>Review before publishing</h2>
          <p>Set a title, section, and summary for each document. Nothing is published until you confirm.</p></div>
        <button type="button" className="close" aria-label="Cancel upload" onClick={onCancel}><Icon name="x" /></button>
      </div>

      <div className="review-body">
        {failed.length > 0 && <div className="login-error" role="alert">
          <strong>{failed.length} file{failed.length === 1 ? '' : 's'} not added</strong>
          <ul>{failed.map(f => <li key={f.name}>{f.name}: {f.reason}</li>)}</ul>
        </div>}
        {error && <div className="login-error" role="alert">{error}</div>}
        {!rows.length && <p className="review-empty">No documents to publish.</p>}

        {rows.map((row, index) => {
          const ext = row.doc.name.split('.').pop().toUpperCase();
          const pending = row.doc.status !== 'Indexed';
          return <fieldset key={row.doc.id} className="review-row">
            <legend className="review-file">
              <span className="fileicon"><Icon name="file" /></span>
              <span><strong>{row.doc.name}</strong><small>{ext} · {row.doc.size}</small></span>
              <button type="button" className="text-button" onClick={() => remove(row.doc.id)}>Remove</button>
            </legend>
            {pending && <p className="review-warning"><Icon name="clock" /> Needs processing. The text of {ext} files can't be read in this demo, so readers and the assistant won't see its contents yet.</p>}
            {row.duplicate && <div className="review-duplicate" role="radiogroup" aria-label={'A document named ' + row.doc.name + ' already exists'}>
              <p>A document named <strong>{row.doc.name}</strong> already exists.</p>
              <label><input type="radio" name={'dup-' + row.doc.id} checked={row.replace} onChange={() => update(row.doc.id, { replace: true })} /> Replace existing</label>
              <label><input type="radio" name={'dup-' + row.doc.id} checked={!row.replace} onChange={() => update(row.doc.id, { replace: false })} /> Keep both</label>
            </div>}
            <div className="review-grid">
              <label className="field">Title
                <input ref={index === 0 ? firstRef : undefined} value={row.title} onChange={e => update(row.doc.id, { title: e.target.value })} />
              </label>
              {row.replace
                ? <div className="field">Section<p className="review-keeps">Keeps the place of “{row.duplicate.title}” in {row.duplicate.section}.</p></div>
                : <label className="field">Section
                    <select value={row.section} onChange={e => update(row.doc.id, { section: e.target.value })}>
                      {named.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                      <option value={UNSORTED}>Unsorted</option>
                      <option value={NEW_SECTION}>New section…</option>
                    </select>
                  </label>}
              {!row.replace && row.section === NEW_SECTION && <label className="field review-wide">New section name
                <input value={row.newName} placeholder="For example, Accessories" onChange={e => update(row.doc.id, { newName: e.target.value })} />
              </label>}
              <label className="field review-wide">Summary
                <textarea rows={2} value={row.summary} onChange={e => update(row.doc.id, { summary: e.target.value })} />
              </label>
            </div>
          </fieldset>;
        })}
      </div>

      <div className="review-actions">
        <button type="button" className="text-button" onClick={onCancel}>Cancel</button>
        <button type="submit" className="primary" disabled={!rows.length}><Icon name="upload" /> Publish {rows.length} document{rows.length === 1 ? '' : 's'}</button>
      </div>
    </form>
  </div>;
}
