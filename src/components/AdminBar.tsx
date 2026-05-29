import { useState, type FormEvent } from 'react';

interface Props {
  isAdmin: boolean;
  authError: string | null;
  onLogin: (login: string, password: string) => Promise<void>;
  onLogout: () => Promise<void>;
  onClearError: () => void;
}

export function AdminBar({
  isAdmin,
  authError,
  onLogin,
  onLogout,
  onClearError,
}: Props) {
  const [open, setOpen] = useState(false);
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    onClearError();
    try {
      await onLogin(login.trim(), password);
      setPassword('');
      setOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  if (isAdmin) {
    return (
      <div className="admin-bar admin-bar--logged">
        <span className="admin-badge">Организатор</span>
        <button
          type="button"
          className="btn btn-small btn-secondary"
          onClick={() => onLogout()}
        >
          Выйти
        </button>
      </div>
    );
  }

  return (
    <div className="admin-bar">
      {!open ? (
        <button
          type="button"
          className="btn btn-small btn-secondary"
          onClick={() => {
            setOpen(true);
            onClearError();
          }}
        >
          Вход для организатора
        </button>
      ) : (
        <form className="admin-login-form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Логин"
            value={login}
            autoComplete="username"
            onChange={(e) => setLogin(e.target.value)}
            disabled={submitting}
          />
          <input
            type="password"
            placeholder="Пароль"
            value={password}
            autoComplete="current-password"
            onChange={(e) => setPassword(e.target.value)}
            disabled={submitting}
          />
          <button
            type="submit"
            className="btn btn-small btn-primary"
            disabled={submitting || !login.trim() || !password}
          >
            {submitting ? '…' : 'Войти'}
          </button>
          <button
            type="button"
            className="btn btn-small btn-secondary"
            onClick={() => {
              setOpen(false);
              setPassword('');
              onClearError();
            }}
            disabled={submitting}
          >
            Отмена
          </button>
        </form>
      )}
      {authError && open && (
        <p className="admin-login-error" role="alert">
          {authError}
        </p>
      )}
    </div>
  );
}
