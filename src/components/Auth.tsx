import React, { useState } from 'react';
import { supabaseClient } from '../context/AuthContext';

type AuthMode = 'login' | 'signup' | 'forgot-password' | 'reset-password';

export function Auth() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [mode, setMode] = useState<AuthMode>('login');
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const { error } = await supabaseClient.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const { error } = await supabaseClient.auth.signUp({
        email,
        password,
        options: {
          data: {
            username,
            display_name: displayName,
          },
        },
      });
      if (error) throw error;
      setMessage({ 
        type: 'success', 
        text: 'Cadastro realizado! Verifique seu e-mail para confirmar (se habilitado no Supabase) ou faca login.' 
      });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth#recover`,
      });
      if (error) throw error;
      setMessage({ 
        type: 'success', 
        text: 'Enviamos um link de recuperacao para seu e-mail. Verifique sua caixa de entrada.' 
      });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const { error } = await supabaseClient.auth.updateUser({
        password,
      });
      if (error) throw error;
      setMessage({ type: 'success', text: 'Senha atualizada com sucesso! Faca login com sua nova senha.' });
      setTimeout(() => setMode('login'), 2000);
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const renderLoginForm = () => (
    <form onSubmit={handleLogin} className="flex flex-col gap-4 w-full">
      <input
        type="email"
        placeholder="E-mail"
        className="bg-black border border-gray-800 text-white p-3 rounded-md outline-none focus:border-[#1d9bf0]"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <input
        type="password"
        placeholder="Senha"
        className="bg-black border border-gray-800 text-white p-3 rounded-md outline-none focus:border-[#1d9bf0]"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      <button
        type="submit"
        disabled={loading}
        className="bg-white text-black font-bold p-3 rounded-full hover:bg-gray-200 transition disabled:opacity-50"
      >
        {loading ? 'Carregando...' : 'Entrar'}
      </button>
      <button
        type="button"
        onClick={() => setMode('forgot-password')}
        className="text-[#1d9bf0] mt-2 hover:underline text-sm text-center"
      >
        Esqueceu a senha?
      </button>
    </form>
  );

  const renderSignUpForm = () => (
    <form onSubmit={handleSignUp} className="flex flex-col gap-4 w-full">
      <input
        type="text"
        placeholder="Nome de usuario (@)"
        className="bg-black border border-gray-800 text-white p-3 rounded-md outline-none focus:border-[#1d9bf0]"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        required
        minLength={3}
        maxLength={15}
      />
      <input
        type="text"
        placeholder="Nome de exibicao"
        className="bg-black border border-gray-800 text-white p-3 rounded-md outline-none focus:border-[#1d9bf0]"
        value={displayName}
        onChange={(e) => setDisplayName(e.target.value)}
        required
        maxLength={50}
      />
      <input
        type="email"
        placeholder="E-mail"
        className="bg-black border border-gray-800 text-white p-3 rounded-md outline-none focus:border-[#1d9bf0]"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <input
        type="password"
        placeholder="Senha"
        className="bg-black border border-gray-800 text-white p-3 rounded-md outline-none focus:border-[#1d9bf0]"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        minLength={6}
      />
      <button
        type="submit"
        disabled={loading}
        className="bg-white text-black font-bold p-3 rounded-full hover:bg-gray-200 transition disabled:opacity-50"
      >
        {loading ? 'Carregando...' : 'Cadastrar'}
      </button>
    </form>
  );

  const renderForgotPasswordForm = () => (
    <form onSubmit={handleForgotPassword} className="flex flex-col gap-4 w-full">
      <p className="text-gray-400 text-sm text-center">
        Digite seu e-mail e enviaremos um link para redefinir sua senha.
      </p>
      <input
        type="email"
        placeholder="E-mail"
        className="bg-black border border-gray-800 text-white p-3 rounded-md outline-none focus:border-[#1d9bf0]"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <button
        type="submit"
        disabled={loading}
        className="bg-white text-black font-bold p-3 rounded-full hover:bg-gray-200 transition disabled:opacity-50"
      >
        {loading ? 'Enviando...' : 'Enviar link'}
      </button>
    </form>
  );

  const renderResetPasswordForm = () => (
    <form onSubmit={handleResetPassword} className="flex flex-col gap-4 w-full">
      <p className="text-gray-400 text-sm text-center">
        Digite sua nova senha.
      </p>
      <input
        type="password"
        placeholder="Nova senha"
        className="bg-black border border-gray-800 text-white p-3 rounded-md outline-none focus:border-[#1d9bf0]"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        minLength={6}
      />
      <button
        type="submit"
        disabled={loading}
        className="bg-white text-black font-bold p-3 rounded-full hover:bg-gray-200 transition disabled:opacity-50"
      >
        {loading ? 'Atualizando...' : 'Atualizar senha'}
      </button>
    </form>
  );

  const getTitle = () => {
    switch (mode) {
      case 'signup': return 'Criar Conta';
      case 'forgot-password': return 'Recuperar Senha';
      case 'reset-password': return 'Redefinir Senha';
      default: return 'Entrar no X';
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-[#15181c] rounded-2xl border border-gray-800 w-full max-w-sm mx-auto my-10">
      <h2 className="text-2xl font-bold text-white mb-6">
        {getTitle()}
      </h2>
      
      {message && (
        <div className={`w-full p-3 rounded-md mb-4 text-sm ${
          message.type === 'success' ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400'
        }`}>
          {message.text}
        </div>
      )}

      {mode === 'login' && renderLoginForm()}
      {mode === 'signup' && renderSignUpForm()}
      {mode === 'forgot-password' && renderForgotPasswordForm()}
      {mode === 'reset-password' && renderResetPasswordForm()}

      <div className="flex flex-col gap-2 mt-6 w-full">
        {mode === 'login' && (
          <>
            <button
              onClick={() => setMode('signup')}
              className="text-[#1d9bf0] hover:underline text-sm text-center"
            >
              Nao tem uma conta? Cadastre-se
            </button>
          </>
        )}
        {mode === 'signup' && (
          <button
            onClick={() => setMode('login')}
            className="text-[#1d9bf0] hover:underline text-sm text-center"
          >
            Ja tem uma conta? Entre aqui
          </button>
        )}
        {mode === 'forgot-password' && (
          <button
            onClick={() => setMode('login')}
            className="text-[#1d9bf0] hover:underline text-sm text-center"
          >
            Voltar para login
          </button>
        )}
        {mode === 'reset-password' && (
          <button
            onClick={() => setMode('login')}
            className="text-[#1d9bf0] hover:underline text-sm text-center"
          >
            Voltar para login
          </button>
        )}
      </div>
    </div>
  );
}
