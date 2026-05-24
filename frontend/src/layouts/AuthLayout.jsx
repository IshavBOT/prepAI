import { Outlet, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

/** AuthLayout — centered layout for login and register pages */
export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-background flex">
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/20 via-background to-background" />
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-accent/10 rounded-full blur-3xl" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 max-w-md"
        >
          <div className="flex items-center gap-2 mb-8">
            <Sparkles className="h-8 w-8 text-accent" />
            <span className="text-2xl font-bold">PrepAI</span>
          </div>
          <h1 className="text-4xl font-bold mb-4 leading-tight">
            Ace your next interview with AI
          </h1>
          <p className="text-muted text-lg">
            Personalized mock interviews, skill gap analysis, and learning roadmaps — all powered by AI.
          </p>
        </motion.div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <Link to="/" className="lg:hidden flex items-center gap-2 mb-8">
          <Sparkles className="h-6 w-6 text-accent" />
          <span className="text-xl font-bold">PrepAI</span>
        </Link>
        <Outlet />
      </div>
    </div>
  );
}
