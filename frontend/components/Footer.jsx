export default function Footer() {
  return (
    <footer className="w-full border-t border-white/10 py-8 mt-auto bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="text-white font-bold text-xl">
          Flow<span className="text-primary">OS</span>
        </div>
        <div className="flex flex-wrap justify-center items-center gap-4 md:gap-6 text-sm text-textMuted font-medium">
          <a href="/whitepaper" className="hover:text-primary transition-colors">Whitepaper</a>
          <a href="/about" className="hover:text-primary transition-colors">About</a>
          <a href="/docs" className="hover:text-primary transition-colors">Docs</a>
          <a href="https://github.com/shriyashsoni" target="_blank" rel="noreferrer" className="hover:text-primary transition-colors">GitHub</a>
        </div>
        <p className="text-sm text-textMuted">Built on FlowOS</p>
      </div>
    </footer>
  );
}