'use client';
import { useState, useRef } from 'react';

export default function Home() {
  const [preview, setPreview] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | predicting | done | error
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const inputRef = useRef(null);

  async function onFileChange(e) {
    const file = e.target.files?.[0];
    if (!file || status === 'predicting') return;

    setResult(null);
    setErrorMsg('');
    setPreview(URL.createObjectURL(file));
    setStatus('predicting');

    try {
      const base64 = await fileToBase64(file);
      const res = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64 })
      });

      if (!res.ok) throw new Error('Prediction failed');
      const data = await res.json(); // { isHotdog, hotdogCount, confidence, classification }
      setResult(data);
      setStatus('done');
    } catch (err) {
      console.error(err);
      setErrorMsg(err?.message || 'Unexpected error');
      setStatus('error');
    } finally {
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  const isHotdog = !!result?.isHotdog;

  return (
    <main style={{
      minHeight: '100vh',
      display: 'grid',
      placeItems: 'center',
      background: '#0f172a',
      color: 'white',
      padding: '2rem'
    }}>
      <div style={{ width: '100%', maxWidth: 560 }}>
        <h1 style={{ marginBottom: '1rem', fontSize: 22, fontWeight: 700 }}>SeeFood</h1>
        <p style={{ opacity: 0.8, marginBottom: '1rem' }}>Upload an image for analysis.</p>

        <label htmlFor="uploader" style={{
          display: 'inline-block',
          padding: '.75rem 1rem',
          borderRadius: 10,
          border: '1px solid #334155',
          background: '#0b1220',
          cursor: status === 'predicting' ? 'not-allowed' : 'pointer',
          opacity: status === 'predicting' ? 0.6 : 1,
          userSelect: 'none'
        }}>
          <input
            id="uploader"
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={onFileChange}
            style={{ display: 'none' }}
            disabled={status === 'predicting'}
          />
          Choose photo
        </label>

        {preview && (
          <div style={{ marginTop: '1rem' }}>
            <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden' }}>
              {(status === 'done' || status === 'error') && (
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '.5rem',
                  padding: '.75rem 1rem',
                  background: status === 'error' ? '#ef4444' : (isHotdog ? '#22c55e' : '#ef4444'),
                  color: 'white',
                  fontWeight: 800,
                  textShadow: '0 1px 1px rgba(0,0,0,0.25)'
                }}>
                  <div
                    style={{
                      width: '2rem',
                      height: '2rem',
                      borderRadius: '50%',
                      background: 'rgba(0,0,0,0.15)',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: 20
                    }}
                    >
                    {status === 'error' ? '⚠️' : (isHotdog ? '🌭' : '❌')}
                  </div>
                  <span style={{ fontSize: 20 }}>
                    {status === 'error' ? 'Try again' : (isHotdog ? 'Hotdog!' : 'Not hotdog!')}
                  </span>
                </div>
              )}

              <img src={preview} alt="preview" style={{ width: '100%', display: 'block' }} />
            </div>
          </div>
        )}

        {status === 'predicting' && (
          <span>Analyzing…</span>
        )}

        {status === 'done' && result && (
          <div
            style={{
              marginTop: '.5rem',
              fontSize: 13,
              opacity: 0.9
            }}
          >
            {result.classification && <span>label: {result.classification}</span>}

            {typeof result.hotdogCount === 'number' && (
              <>
                <div>confidence: {(result.confidence * 100).toFixed(1)}%</div>
                <div>detections: {result.hotdogCount}</div>
              </>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = (error) => reject(error);
  });
}
