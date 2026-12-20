import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 px-6 py-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">

        <Link
          to="/"
          className="text-xl font-bold text-white"
        >
          ResumeIQ<span className="text-blue-500">.</span>
        </Link>

        <p className="text-center text-sm text-slate-500">
          Intelligent resume insights for smarter career decisions.
        </p>

        <p className="text-sm text-slate-500">
          © {new Date().getFullYear()} ResumeIQ
        </p>

      </div>
    </footer>
  );
}

export default Footer;