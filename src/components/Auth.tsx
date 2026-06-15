import React, { useState } from 'react';
import { supabaseClient } from '../context/AuthContext';

export function Auth() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isSignUp) {
        const { error } = await supabaseClient.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        alert('Confirme seu e-mail para continuar (se habilitado no Supabase) ou tente fazer login.');
      } else {
        const { error } = await supabaseClient.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      }
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-[#15181c] rounded-2xl border border-gray-800 w-full max-w-sm mx-auto my-10">
      <h2 className="text-2xl font-bold text-white mb-6">
        {isSignUp ? 'Criar Conta' : 'Entrar no X'}
      </h2>
      <form onSubmit={handleAuth} className="flex flex-col gap-4 w-full">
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
          {loading ? 'Carregando...' : (isSignUp ? 'Cadastrar' : 'Entrar')}
        </button>
      </form>
      <button
        onClick={() => setIsSignUp(!isSignUp)}
        className="text-[#1d9bf0] mt-4 hover:underline text-sm"
      >
        {isSignUp ? 'Já tem uma conta? Entre aqui' : 'Não tem uma conta? Cadastre-se'}
      </button>
    </div>
  );
}
