import { useEffect, useId, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../AuthContext.jsx';
import { loginErrors, registerErrors, safeFrom, PASSWORD_MIN } from '../lib/account.js';
import PageMeta from '../components/PageMeta.jsx';

// Search-result lines: both pages speak to gym owners, as the forms do.
const DESCRIPTIONS = {
  login: 'Gym owners: log in to update your Nairobi gym listing, photos and prices, and read enquiries from visitors.',
  register: 'Create a gym owner account to list your Nairobi gym with photos and prices, and get enquiries from people nearby.',
};

// One page for both forms: mode is 'login' or 'register'.
// Same pattern as the enquiry form: our checks first (after the first submit),
// then the server's answer, which is the one that counts.
const FIELDS = { login: ['email', 'password'], register: ['email', 'password', 'role'] };

// Two choices are shown as two tappable options, not a drop-down that hides them.
const ROLES = [
  { value: 'visitor', label: 'Find a gym', hint: 'Browse gyms and send enquiries.' },
  { value: 'owner', label: 'List my gym', hint: 'Add your gym, photos and prices, and read enquiries.' },
];

// One honest line under the heading: saved gyms live on this device, so no
// account is needed for them.
const INTRO = {
  login: 'Gym owners: manage your listing and read enquiries.',
  register: 'Free to join. You can save gyms without an account.',
};

export default function AuthPage({ mode }) {
  const id = useId();
  const { user, login, register } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const isRegister = mode === 'register';
  const order = FIELDS[mode];
  const check = isRegister ? registerErrors : loginErrors;

  const [values, setValues] = useState({ email: '', password: '', role: '' });
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState(null); // { fields, message }
  const boxes = { email: useRef(null), password: useRef(null), role: useRef(null) };

  const bannerRef = useRef(null);

  // Focus the banner once, when a new server error arrives, not on every render
  // (that stole the cursor from the box while typing). Must run before any early return.
  useEffect(() => {
    if (serverError) bannerRef.current?.focus();
  }, [serverError]);

  const errors = { ...(tried ? check(values) : {}), ...(serverError?.fields ?? {}) };

  const from = safeFrom(location.state?.from);
  // Already logged in (or just became so): go where they were headed.
  if (user) return <Navigate to={from} replace />;

  const change = (event) => {
    const { name, value } = event.target;
    setValues((v) => ({ ...v, [name]: value }));
    setServerError((e) => {
      // Nothing to clear for this box: keep the same object. A new copy would count
      // as a new error and the banner would take the cursor on every key press.
      if (!e || !e.fields[name]) return e;
      const fields = { ...e.fields, [name]: undefined };
      const hadFieldErrors = Object.values(e.fields).some(Boolean);
      // The message only described the field errors: once none are left, drop it,
      // or a banner would pop up while the person is still typing.
      if (hadFieldErrors && !Object.values(fields).some(Boolean)) return null;
      return { ...e, fields };
    });
  };

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    const found = check(values);
    const firstWrong = order.find((box) => found[box]);
    if (firstWrong) {
      setTried(true);
      boxes[firstWrong].current.focus();
      return;
    }
    setBusy(true);
    setServerError(null);
    const credentials = { email: values.email.trim(), password: values.password };
    try {
      if (isRegister) await register({ ...credentials, role: values.role });
      await login(credentials); // sets the user; the Navigate above then takes over
      navigate(from, { replace: true });
    } catch (err) {
      const fields = Object.fromEntries(
        Object.entries(err.fields ?? {})
          .filter(([box]) => order.includes(box))
          .map(([box, list]) => [box, Array.isArray(list) ? list[0] : String(list)]),
      );
      setServerError({ fields, message: err.message });
      const firstWrong = order.find((box) => fields[box]);
      if (firstWrong) boxes[firstWrong].current.focus();
    } finally {
      setBusy(false);
    }
  };

  const props = (box, hintId) => ({
    id: `${id}-${box}`,
    name: box,
    value: values[box],
    onChange: change,
    ref: boxes[box],
    'aria-invalid': Boolean(errors[box]),
    'aria-describedby': [hintId, errors[box] && `${id}-${box}-error`].filter(Boolean).join(' ') || undefined,
  });
  const errorText = (box) =>
    errors[box] && (
      <p className="hint hint-error" id={`${id}-${box}-error`}>{errors[box]}</p>
    );

  const title = isRegister ? 'Create an account' : 'Log in';
  // Fields the server complained about are shown under the boxes, so the banner
  // only appears for a general problem (wrong password, no network).
  const showBanner = serverError?.message && !Object.values(serverError.fields).some(Boolean);

  return (
    <main className="page auth">
      <PageMeta title={`${title} | Nairobi gyms`} description={DESCRIPTIONS[mode]} />
      <h1>{title}</h1>
      <p className="auth-intro muted">{INTRO[mode]}</p>
      {showBanner && (
        <div className="notice notice-error" role="alert" tabIndex={-1} ref={bannerRef}>
          <p>{serverError.message}</p>
        </div>
      )}
      <form onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor={`${id}-email`}>Email</label>
          <input type="email" autoComplete="email" inputMode="email" {...props('email')} />
          {errorText('email')}
        </div>
        <div className="field">
          <label htmlFor={`${id}-password`}>Password</label>
          {isRegister && <p className="hint" id={`${id}-password-hint`}>At least {PASSWORD_MIN} characters.</p>}
          <input
            type="password"
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            {...props('password', isRegister ? `${id}-password-hint` : undefined)}
          />
          {errorText('password')}
        </div>
        {isRegister && (
          <fieldset className="role-choice">
            <legend>I want to</legend>
            <div className="role-options">
              {ROLES.map((r, i) => (
                <label className="role-option" key={r.value}>
                  <input
                    type="radio"
                    name="role"
                    value={r.value}
                    checked={values.role === r.value}
                    onChange={change}
                    ref={i === 0 ? boxes.role : undefined}
                    aria-labelledby={`${id}-role-${r.value}`}
                    aria-invalid={Boolean(errors.role)}
                    aria-describedby={[`${id}-role-${r.value}-hint`, errors.role && `${id}-role-error`]
                      .filter(Boolean)
                      .join(' ')}
                  />
                  <span className="role-option-text">
                    <span className="role-option-title" id={`${id}-role-${r.value}`}>{r.label}</span>
                    <span className="hint" id={`${id}-role-${r.value}-hint`}>{r.hint}</span>
                  </span>
                </label>
              ))}
            </div>
            {errorText('role')}
          </fieldset>
        )}
        <button type="submit" disabled={busy}>
          {busy ? 'Please wait…' : title}
        </button>
      </form>
      <p className="auth-switch">
        {isRegister ? (
          <>Already have an account? <Link to="/login" state={location.state}>Log in</Link></>
        ) : (
          <>New here? <Link to="/register" state={location.state}>Create an account</Link></>
        )}
      </p>
    </main>
  );
}
