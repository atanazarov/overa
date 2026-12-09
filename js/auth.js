import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from './supabase-config.js';

const CONFIGURED = !SUPABASE_URL.includes('YOUR_PROJECT_ID')
  && !SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_ANON_KEY');

export function initializeAuth({ onAuthenticated, onSignedOut } = {}) {
  const form = document.getElementById('loginForm');
  if (!form) return;

  const emailInput = document.getElementById('adminEmail');
  const passwordInput = document.getElementById('adminPassword');
  const submitButton = form.querySelector('button[type="submit"]');
  const message = document.getElementById('loginMessage');

  const setMessage = (text, isError = false) => {
    if (!message) return;
    message.textContent = text;
    message.classList.toggle('is-error', isError);
  };

  if (!CONFIGURED) {
    form.querySelectorAll('input, button').forEach((control) => {
      control.disabled = true;
    });
    setMessage('Supabase sozlamalari kiritilmagan. README dagi sozlash bosqichlarini bajaring.', true);
    return;
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false
    }
  });

  const setLoading = (loading) => {
    submitButton.disabled = loading;
    submitButton.textContent = loading ? 'Tekshirilmoqda...' : 'Admin panelga kirish';
  };

  const verifyAdmin = async (session) => {
    if (!session) {
      onSignedOut?.();
      return;
    }

    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      await supabase.auth.signOut();
      onSignedOut?.();
      setMessage('Sessiyani tekshirib bo‘lmadi. Qayta kiring.', true);
      return;
    }

    if (data.user.app_metadata?.role !== 'admin') {
      await supabase.auth.signOut();
      onSignedOut?.();
      setMessage('Bu hisobga admin huquqi berilmagan.', true);
      return;
    }

    setMessage('Muvaffaqiyatli kirildi.');
    onAuthenticated?.(data.user);
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage('Hisob tekshirilmoqda...');

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: emailInput.value.trim(),
        password: passwordInput.value
      });

      if (error || !data.session) {
        setMessage('Email yoki parol noto‘g‘ri.', true);
        return;
      }

      await verifyAdmin(data.session);
    } catch {
      setMessage('Kirish vaqtida xatolik yuz berdi. Keyinroq urinib ko‘ring.', true);
    } finally {
      setLoading(false);
    }
  });

  document.getElementById('adminExit')?.addEventListener('click', async () => {
    setLoading(true);
    const { error } = await supabase.auth.signOut();
    setLoading(false);
    if (error) setMessage('Hisobdan chiqishda xatolik yuz berdi.', true);
  });

  supabase.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT') onSignedOut?.();
  });

  supabase.auth.getSession()
    .then(({ data, error }) => {
      if (error) {
        setMessage('Sessiyani yuklab bo‘lmadi. Qayta kiring.', true);
        return;
      }
      if (data.session) return verifyAdmin(data.session);
      onSignedOut?.();
    })
    .catch(() => setMessage('Supabase bilan bog‘lanib bo‘lmadi.', true));
}
