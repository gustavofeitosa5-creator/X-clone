import { Auth } from '../components/Auth';

export function AuthPage() {
  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4">
      <div className="mb-8 text-white">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-12 w-12 fill-current text-white"><g><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path></g></svg>
      </div>
      <div className="w-full max-w-md">
        <h1 className="text-4xl md:text-6xl font-black text-white mb-10 text-center">Acontecendo agora</h1>
        <h2 className="text-2xl font-bold text-white mb-6 text-center">Inscreva-se hoje</h2>
        <Auth />
      </div>
    </div>
  );
}
