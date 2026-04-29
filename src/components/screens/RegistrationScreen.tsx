import { useState, useRef } from 'react';

interface Props {
  onPlay: (name: string, email: string) => void;
}

export default function RegistrationScreen({ onPlay }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const nameRef = useRef<HTMLInputElement>(null);

  const handleSubmit = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      nameRef.current?.focus();
      return;
    }
    onPlay(trimmed, email.trim());
  };

  return (
    <div className="reg-screen">
      <img src="/logo.svg" alt="OMODA | JAECOO" className="reg-logo" />

      <h1 className="reg-title">ULOVI JAECOO 5</h1>

      <div className="reg-form">
        <div className="reg-field">
          <label className="reg-label">Ime i Prezime</label>
          <input
            ref={nameRef}
            className="reg-input"
            type="text"
            placeholder=""
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            maxLength={40}
            autoFocus
          />
        </div>

        <div className="reg-field">
          <label className="reg-label">Email</label>
          <input
            className="reg-input"
            type="email"
            placeholder=""
            value={email}
            onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            maxLength={80}
          />
        </div>

        <button
          className="reg-btn"
          onTouchStart={handleSubmit}
          onClick={handleSubmit}
        >
          POKRENI
        </button>
      </div>
    </div>
  );
}
