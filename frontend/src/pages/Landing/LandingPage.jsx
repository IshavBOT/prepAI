import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Mic,
  FileText,
  BarChart3,
  Map,
  Briefcase,
  CheckCircle,
  Star,
  ArrowRight,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/Common/ui/button';
import { Card, CardContent } from '@/components/Common/ui/card';
import LandingNavbar from './LandingNavbar';

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

const FEATURES = [
  { icon: Mic, title: 'AI Mock Interviews', description: 'Practice DSA, System Design, and behavioral questions with real-time AI feedback.' },
  { icon: FileText, title: 'Resume Analysis', description: 'Upload your resume and get AI-powered parsing with skill extraction.' },
  { icon: Briefcase, title: 'Job Matching', description: 'Paste any job description and see exactly which skills you match or miss.' },
  { icon: Map, title: 'Learning Roadmap', description: 'Get a personalized 4-week study plan based on your gaps.' },
  { icon: BarChart3, title: 'Performance Analytics', description: 'Track scores, identify weak areas, and monitor improvement over time.' },
  { icon: Zap, title: 'Instant Feedback', description: 'Detailed scoring rubric with strengths, weaknesses, and ideal answers.' },
];

const STEPS = [
  { step: '01', title: 'Upload Resume', description: 'Upload your PDF resume or create one manually.' },
  { step: '02', title: 'Analyze Job', description: 'Paste a job description to find skill gaps.' },
  { step: '03', title: 'Practice', description: 'Take AI-powered mock interviews tailored to the role.' },
  { step: '04', title: 'Improve', description: 'Follow your roadmap and track progress with analytics.' },
];

const TESTIMONIALS = [
  { name: 'Sarah Chen', role: 'Software Engineer @ Google', text: 'PrepAI helped me identify my weak areas in system design. Landed my dream job in 3 weeks!', rating: 5 },
  { name: 'Marcus Johnson', role: 'Full Stack Developer', text: 'The mock interviews feel incredibly realistic. The feedback is detailed and actionable.', rating: 5 },
  { name: 'Priya Sharma', role: 'Backend Engineer @ Meta', text: 'The skill gap analysis against job descriptions is a game changer for targeted prep.', rating: 5 },
];

const PLANS = [
  { name: 'Free', price: '$0', features: ['3 mock interviews/month', '1 resume upload', 'Basic analytics'], cta: 'Get Started', popular: false },
  { name: 'Pro', price: '$19', features: ['Unlimited interviews', 'Unlimited resumes', 'Full analytics & roadmap', 'Priority AI feedback'], cta: 'Start Free Trial', popular: true },
  { name: 'Team', price: '$49', features: ['Everything in Pro', 'Team dashboard', 'Shared roadmaps', 'Admin controls'], cta: 'Contact Sales', popular: false },
];

/** LandingPage — public marketing page with hero, features, pricing */
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <LandingNavbar />

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-accent/5 via-background to-background" />
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-accent/10 rounded-full blur-3xl" />

        <div className="relative max-w-4xl mx-auto text-center">
          <motion.div {...fadeUp}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-accent/30 bg-accent/10 text-accent text-sm mb-8">
              <Sparkles className="h-4 w-4" />
              AI-Powered Interview Preparation
            </div>
          </motion.div>

          <motion.h1
            {...fadeUp}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold leading-tight mb-6"
          >
            Land your dream job with{' '}
            <span className="bg-gradient-to-r from-accent to-purple-400 bg-clip-text text-transparent">
              AI coaching
            </span>
          </motion.h1>

          <motion.p
            {...fadeUp}
            transition={{ delay: 0.2 }}
            className="text-xl text-muted max-w-2xl mx-auto mb-10"
          >
            Personalized mock interviews, skill gap analysis, and learning roadmaps — everything you need to ace your next technical interview.
          </motion.p>

          <motion.div
            {...fadeUp}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link to="/register">
              <Button size="lg" className="gap-2 text-base px-8">
                Start Preparing
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <a href="#how-it-works">
              <Button variant="outline" size="lg" className="text-base px-8">
                See How It Works
              </Button>
            </a>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need to prepare</h2>
            <p className="text-muted text-lg max-w-xl mx-auto">A complete interview preparation platform powered by AI</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="h-full hover:border-accent/30 transition-all hover:shadow-glow">
                  <CardContent className="p-6">
                    <div className="rounded-lg bg-accent/15 p-3 w-fit mb-4">
                      <feature.icon className="h-6 w-6 text-accent" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                    <p className="text-muted text-sm">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-6 bg-card/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How it works</h2>
            <p className="text-muted text-lg">Four simple steps to interview success</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {STEPS.map((step, i) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="relative"
              >
                <div className="text-5xl font-bold text-accent/20 mb-4">{step.step}</div>
                <h3 className="font-semibold text-lg mb-2">{step.title}</h3>
                <p className="text-muted text-sm">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Loved by engineers</h2>
            <p className="text-muted text-lg">Join thousands preparing smarter with PrepAI</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <Card key={t.name} className="hover:border-accent/20 transition-all">
                <CardContent className="p-6">
                  <div className="flex gap-1 mb-4">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-accent text-accent" />
                    ))}
                  </div>
                  <p className="text-sm text-muted mb-4">&ldquo;{t.text}&rdquo;</p>
                  <div>
                    <p className="font-semibold text-sm">{t.name}</p>
                    <p className="text-xs text-muted">{t.role}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 px-6 bg-card/30">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Simple pricing</h2>
            <p className="text-muted text-lg">Start free, upgrade when you&apos;re ready</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {PLANS.map((plan) => (
              <Card
                key={plan.name}
                className={plan.popular ? 'border-accent shadow-glow relative' : ''}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-accent rounded-full text-xs font-medium text-white">
                    Most Popular
                  </div>
                )}
                <CardContent className="p-6">
                  <h3 className="font-semibold text-lg mb-1">{plan.name}</h3>
                  <div className="mb-6">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    {plan.price !== 'Contact' && <span className="text-muted text-sm">/mo</span>}
                  </div>
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm text-muted">
                        <CheckCircle className="h-4 w-4 text-accent shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link to="/register">
                    <Button variant={plan.popular ? 'default' : 'outline'} className="w-full">
                      {plan.cta}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="rounded-2xl border border-accent/30 bg-gradient-to-br from-accent/20 to-card p-12"
          >
            <h2 className="text-3xl font-bold mb-4">Ready to ace your interview?</h2>
            <p className="text-muted mb-8">Join PrepAI today and start preparing smarter.</p>
            <Link to="/register">
              <Button size="lg" className="gap-2">
                Start Preparing <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-accent" />
            <span className="font-semibold">PrepAI</span>
          </div>
          <p className="text-sm text-muted">© 2026 PrepAI. All rights reserved.</p>
          <div className="flex gap-6 text-sm text-muted">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
            <Link to="/login" className="hover:text-foreground transition-colors">Login</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
