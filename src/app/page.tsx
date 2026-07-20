'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import {
  Menu,
  X,
  Award,
  BookOpen,
  Briefcase,
  HomeIcon,
  ImagePlus,
  Trash2,
  Trophy,
  ChevronRight,
  ExternalLink,
  Shield,
  Server,
  Code,
  Globe,
  Mail,
  Github,
  Linkedin,
} from 'lucide-react';

interface Certificate {
  id: string;
  title: string;
  issuer: string;
  imageBase64: string;
  isCisco: boolean;
  category: string;
  dateEarned: string | null;
  createdAt: string;
}

function AnimatedCounter({ target, suffix = '', duration = 1500 }: { target: number; suffix?: string; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-50px' });
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!inView || hasAnimated.current) return;
    hasAnimated.current = true;

    const startTime = performance.now();
    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [inView, target, duration]);

  return <span ref={ref}>{count}{suffix}</span>;
}

const NAV_ITEMS = [
  { label: 'Home', href: '#home', icon: HomeIcon },
  { label: 'About', href: '#about', icon: BookOpen },
  { label: 'Certificates', href: '#certificates', icon: Award },
  { label: 'Achievements', href: '#achievements', icon: Trophy },
  { label: 'Contact', href: '#contact', icon: Mail },
];

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [ciscoCount, setCiscoCount] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [previewCert, setPreviewCert] = useState<Certificate | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('home');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Form state
  const [formTitle, setFormTitle] = useState('');
  const [formIssuer, setFormIssuer] = useState('');
  const [formImage, setFormImage] = useState('');
  const [formIsCisco, setFormIsCisco] = useState(false);
  const [formCategory, setFormCategory] = useState('general');
  const [formDate, setFormDate] = useState('');

  const loadCertificates = useCallback(() => {
    try {
      const stored = localStorage.getItem('raymard_certificates');
      if (stored) {
        const parsed: Certificate[] = JSON.parse(stored);
        setCertificates(parsed);
        setCiscoCount(parsed.filter(c => c.isCisco).length);
      }
    } catch {
      toast({ title: 'Error', description: 'Failed to load certificates', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadCertificates();
  }, [loadCertificates]);

  // Track active section on scroll
  useEffect(() => {
    const handleScroll = () => {
      const sections = NAV_ITEMS.map(item => item.href.slice(1));
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i]);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 120) {
            setActiveSection(sections[i]);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast({ title: 'Invalid file', description: 'Please select an image file', variant: 'destructive' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: 'File too large', description: 'Maximum file size is 5MB', variant: 'destructive' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setFormImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const resetForm = () => {
    setFormTitle('');
    setFormIssuer('');
    setFormImage('');
    setFormIsCisco(false);
    setFormCategory('general');
    setFormDate('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const saveCertificates = (list: Certificate[]) => {
    setCertificates(list);
    setCiscoCount(list.filter(c => c.isCisco).length);
    localStorage.setItem('raymard_certificates', JSON.stringify(list));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle || !formIssuer || !formImage) {
      toast({ title: 'Missing fields', description: 'Title, issuer, and image are required', variant: 'destructive' });
      return;
    }

    const newCert: Certificate = {
      id: crypto.randomUUID(),
      title: formTitle,
      issuer: formIssuer,
      imageBase64: formImage,
      isCisco: formIsCisco,
      category: formCategory,
      dateEarned: formDate || null,
      createdAt: new Date().toISOString(),
    };
    saveCertificates([newCert, ...certificates]);
    toast({ title: 'Certificate added!', description: `${formTitle} has been added to your portfolio.` });
    resetForm();
    setDialogOpen(false);
  };

  const handleDelete = (id: string, title: string) => {
    saveCertificates(certificates.filter(c => c.id !== id));
    toast({ title: 'Deleted', description: `${title} has been removed.` });
  };

  const scrollTo = (href: string) => {
    setMobileMenuOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  // Skills data
  const skills = [
    { name: 'Networking', icon: Globe, level: 90 },
    { name: 'Cisco IOS', icon: Shield, level: 85 },
    { name: 'Server Admin', icon: Server, level: 80 },
    { name: 'Programming', icon: Code, level: 75 },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* ===== NAVIGATION ===== */}
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
        <nav className="max-w-6xl mx-auto flex items-center justify-between px-4 h-16">
          <button onClick={() => scrollTo('#home')} className="text-xl font-bold tracking-tight hover:opacity-80 transition-opacity">
            <span className="text-primary">Ray</span>mard
          </button>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map(item => (
              <button
                key={item.href}
                onClick={() => scrollTo(item.href)}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeSection === item.href.slice(1)
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 rounded-md hover:bg-accent"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </nav>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden overflow-hidden border-t bg-background"
            >
              <div className="flex flex-col p-4 gap-1">
                {NAV_ITEMS.map(item => (
                  <button
                    key={item.href}
                    onClick={() => scrollTo(item.href)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                      activeSection === item.href.slice(1)
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                    }`}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1">
        {/* ===== HERO SECTION ===== */}
        <section id="home" className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-primary/10" />
          <div className="relative max-w-6xl mx-auto px-4 py-24 md:py-36 flex flex-col items-center text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Badge variant="secondary" className="mb-4 px-3 py-1 text-xs font-medium">
                CCNA Certified | Network Engineer
              </Badge>
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight mb-6"
            >
              Hi, I&apos;m <span className="text-primary">Raymard</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-10"
            >
              A passionate network engineer and programmer specializing in Cisco technologies,
              networking solutions, and building reliable infrastructure.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex gap-4"
            >
              <Button size="lg" onClick={() => scrollTo('#certificates')}>
                View Certificates
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => scrollTo('#contact')}>
                Contact Me
              </Button>
            </motion.div>

            {/* Stats row */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 w-full max-w-2xl"
            >
              {[
                { label: 'Cisco Certs', value: ciscoCount, suffix: '' },
                { label: 'Total Certs', value: certificates.length, suffix: '' },
                { label: 'Skills', value: skills.length, suffix: '+' },
                { label: 'Projects', value: 10, suffix: '+' },
              ].map((stat, i) => (
                <div key={i} className="text-center">
                  <div className="text-3xl md:text-4xl font-bold text-primary">
                    <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ===== ABOUT SECTION ===== */}
        <section id="about" className="py-20 bg-muted/30">
          <div className="max-w-6xl mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center mb-12"
            >
              <Badge variant="outline" className="mb-3">About Me</Badge>
              <h2 className="text-3xl md:text-4xl font-bold">Who I Am</h2>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-10 items-start">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <Card>
                  <CardContent className="p-6 space-y-4">
                    <h3 className="text-xl font-semibold">Network Engineer & Programmer</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      I am Raymard, a dedicated network engineer with a strong foundation in Cisco
                      networking technologies. My expertise spans from configuring and managing enterprise-level
                      networks to developing automation scripts that streamline network operations.
                    </p>
                    <p className="text-muted-foreground leading-relaxed">
                      With hands-on experience in routing, switching, security, and wireless technologies,
                      I bring a comprehensive understanding of how to design, implement, and troubleshoot
                      complex network infrastructures. My programming skills complement my networking
                      knowledge, enabling me to build tools and automate processes that improve efficiency.
                    </p>
                    <div className="flex flex-wrap gap-2 pt-2">
                      {['CCNA', 'Networking', 'Python', 'Cisco IOS', 'Linux', 'Troubleshooting'].map(tag => (
                        <Badge key={tag} variant="secondary">{tag}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="space-y-4"
              >
                {skills.map((skill) => (
                  <Card key={skill.name}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <skill.icon className="w-4 h-4 text-primary" />
                          <span className="font-medium text-sm">{skill.name}</span>
                        </div>
                        <span className="text-sm text-muted-foreground">{skill.level}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${skill.level}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 1, delay: 0.3 }}
                          className="h-full rounded-full bg-primary"
                        />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </motion.div>
            </div>
          </div>
        </section>

        {/* ===== CERTIFICATES SECTION ===== */}
        <section id="certificates" className="py-20">
          <div className="max-w-6xl mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center mb-12"
            >
              <Badge variant="outline" className="mb-3">Credentials</Badge>
              <h2 className="text-3xl md:text-4xl font-bold">My Certificates</h2>
              <p className="text-muted-foreground mt-3 max-w-lg mx-auto">
                Upload and showcase your professional certificates and certifications here.
              </p>
            </motion.div>

            {/* Add Certificate Button */}
            <div className="flex justify-center mb-8">
              <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
                <DialogTrigger asChild>
                  <Button size="lg" className="gap-2">
                    <ImagePlus className="w-4 h-4" />
                    Add Certificate
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Add New Certificate</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4 pt-2">
                    <div className="space-y-2">
                      <Label htmlFor="cert-title">Certificate Title *</Label>
                      <Input
                        id="cert-title"
                        placeholder="e.g., CCNA - Cisco Certified Network Associate"
                        value={formTitle}
                        onChange={e => setFormTitle(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="cert-issuer">Issuer *</Label>
                      <Input
                        id="cert-issuer"
                        placeholder="e.g., Cisco Systems"
                        value={formIssuer}
                        onChange={e => setFormIssuer(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="cert-category">Category</Label>
                      <Select value={formCategory} onValueChange={setFormCategory}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="general">General</SelectItem>
                          <SelectItem value="cisco">Cisco</SelectItem>
                          <SelectItem value="programming">Programming</SelectItem>
                          <SelectItem value="cloud">Cloud</SelectItem>
                          <SelectItem value="security">Security</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="cert-date">Date Earned</Label>
                      <Input
                        id="cert-date"
                        type="date"
                        value={formDate}
                        onChange={e => setFormDate(e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Certificate Image *</Label>
                      <Input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        required
                      />
                      {formImage && (
                        <div className="mt-2 rounded-md overflow-hidden border max-h-40">
                          <img
                            src={formImage}
                            alt="Preview"
                            className="w-full h-full object-contain"
                          />
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="is-cisco"
                        checked={formIsCisco}
                        onCheckedChange={(checked) => setFormIsCisco(checked === true)}
                      />
                      <Label htmlFor="is-cisco" className="text-sm font-normal cursor-pointer">
                        This is a Cisco certificate
                      </Label>
                    </div>

                    <div className="flex gap-3 pt-2">
                      <Button type="submit" className="flex-1">Add Certificate</Button>
                      <Button type="button" variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>
                        Cancel
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Certificates Grid */}
            {loading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => (
                  <Card key={i} className="overflow-hidden">
                    <div className="h-48 bg-muted animate-pulse" />
                    <CardContent className="p-4 space-y-2">
                      <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
                      <div className="h-3 bg-muted rounded animate-pulse w-1/2" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : certificates.length === 0 ? (
              <Card className="max-w-md mx-auto">
                <CardContent className="p-8 text-center">
                  <Award className="w-12 h-12 mx-auto text-muted-foreground/40 mb-4" />
                  <h3 className="font-semibold mb-1">No certificates yet</h3>
                  <p className="text-sm text-muted-foreground">
                    Click &quot;Add Certificate&quot; to upload your first certificate image.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence mode="popLayout">
                  {certificates.map(cert => (
                    <motion.div
                      key={cert.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Card className="overflow-hidden group hover:shadow-lg transition-shadow h-full flex flex-col">
                        <div
                          className="relative h-48 bg-muted cursor-pointer overflow-hidden"
                          onClick={() => { setPreviewCert(cert); setPreviewOpen(true); }}
                        >
                          <img
                            src={cert.imageBase64}
                            alt={cert.title}
                            className="w-full h-full object-contain transition-transform group-hover:scale-105"
                          />
                          <div className="absolute top-2 right-2 flex gap-1">
                            {cert.isCisco && (
                              <Badge className="bg-green-600 text-white text-xs">Cisco</Badge>
                            )}
                            {!(cert.isCisco && cert.category === 'cisco') && (
                              <Badge variant="secondary" className="text-xs capitalize">{cert.category}</Badge>
                            )}
                          </div>
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                            <ExternalLink className="w-6 h-6 text-white drop-shadow" />
                          </div>
                        </div>
                        <CardContent className="p-4 flex-1 flex flex-col">
                          <h3 className="font-semibold text-sm leading-tight mb-1 line-clamp-2">{cert.title}</h3>
                          <p className="text-xs text-muted-foreground mb-1">{cert.issuer}</p>
                          {cert.dateEarned && (
                            <p className="text-xs text-muted-foreground/70 mb-3">{cert.dateEarned}</p>
                          )}
                          <div className="mt-auto flex justify-end pt-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:text-destructive hover:bg-destructive/10 h-8 px-2"
                              onClick={() => handleDelete(cert.id, cert.title)}
                            >
                              <Trash2 className="w-3.5 h-3.5 mr-1" />
                              Remove
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </section>

        {/* Certificate Preview Dialog */}
        <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
          <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
            {previewCert && (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 flex-wrap">
                    {previewCert.title}
                    {previewCert.isCisco && <Badge className="bg-green-600 text-white">Cisco</Badge>}
                  </DialogTitle>
                </DialogHeader>
                <div className="rounded-md overflow-hidden border">
                  <img
                    src={previewCert.imageBase64}
                    alt={previewCert.title}
                    className="w-full h-auto object-contain"
                  />
                </div>
                <div className="flex gap-4 text-sm text-muted-foreground">
                  <span><strong>Issuer:</strong> {previewCert.issuer}</span>
                  {previewCert.dateEarned && <span><strong>Date:</strong> {previewCert.dateEarned}</span>}
                  <span><strong>Category:</strong> <span className="capitalize">{previewCert.category}</span></span>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>

        {/* ===== ACHIEVEMENTS SECTION ===== */}
        <section id="achievements" className="py-20 bg-muted/30">
          <div className="max-w-6xl mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center mb-12"
            >
              <Badge variant="outline" className="mb-3">Milestones</Badge>
              <h2 className="text-3xl md:text-4xl font-bold">Achievements</h2>
            </motion.div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Cisco Certificates Counter */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <Card className="h-full border-2 border-green-500/30 hover:border-green-500/60 transition-colors">
                  <CardContent className="p-6 text-center h-full flex flex-col items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mb-4">
                      <Shield className="w-8 h-8 text-green-600" />
                    </div>
                    <motion.div
                      className="text-5xl font-bold text-green-600 mb-2"
                      key={ciscoCount}
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 200, damping: 12 }}
                    >
                      {ciscoCount}
                    </motion.div>
                    <h3 className="font-semibold text-lg mb-1">Cisco Certificates</h3>
                    <p className="text-sm text-muted-foreground">
                      Including CCNA and other Cisco certifications earned
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              {/* CCNA Certificate Highlight */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <Card className="h-full">
                  <CardContent className="p-6 text-center h-full flex flex-col items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                      <Award className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="font-semibold text-lg mb-1">CCNA Certified</h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      Cisco Certified Network Associate — Programming &amp; Networking
                    </p>
                    <Badge className="bg-green-600 text-white">Verified</Badge>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Total Certificates */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                <Card className="h-full">
                  <CardContent className="p-6 text-center h-full flex flex-col items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center mb-4">
                      <Trophy className="w-8 h-8 text-amber-600" />
                    </div>
                    <motion.div
                      className="text-5xl font-bold text-amber-600 mb-2"
                      key={certificates.length}
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 200, damping: 12 }}
                    >
                      {certificates.length}
                    </motion.div>
                    <h3 className="font-semibold text-lg mb-1">Total Certificates</h3>
                    <p className="text-sm text-muted-foreground">
                      Professional certifications across all categories
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Network Expertise */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.4 }}
              >
                <Card className="h-full">
                  <CardContent className="p-6 text-center h-full flex flex-col items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center mb-4">
                      <Globe className="w-8 h-8 text-blue-600" />
                    </div>
                    <h3 className="font-semibold text-lg mb-1">Network Expert</h3>
                    <p className="text-sm text-muted-foreground">
                      Skilled in routing, switching, VLANs, ACLs, and network troubleshooting
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Programming Skills */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.5 }}
              >
                <Card className="h-full">
                  <CardContent className="p-6 text-center h-full flex flex-col items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-purple-500/10 flex items-center justify-center mb-4">
                      <Code className="w-8 h-8 text-purple-600" />
                    </div>
                    <h3 className="font-semibold text-lg mb-1">Programming</h3>
                    <p className="text-sm text-muted-foreground">
                      Python scripting, network automation, and infrastructure as code
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Problem Solver */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.6 }}
              >
                <Card className="h-full">
                  <CardContent className="p-6 text-center h-full flex flex-col items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-rose-500/10 flex items-center justify-center mb-4">
                      <Briefcase className="w-8 h-8 text-rose-600" />
                    </div>
                    <h3 className="font-semibold text-lg mb-1">Problem Solver</h3>
                    <p className="text-sm text-muted-foreground">
                      Analytical thinker with experience in complex network diagnostics and resolution
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ===== CONTACT SECTION ===== */}
        <section id="contact" className="py-20">
          <div className="max-w-6xl mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center mb-12"
            >
              <Badge variant="outline" className="mb-3">Get in Touch</Badge>
              <h2 className="text-3xl md:text-4xl font-bold">Contact Me</h2>
              <p className="text-muted-foreground mt-3 max-w-lg mx-auto">
                Interested in working together? Feel free to reach out through any of the channels below.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="flex flex-wrap justify-center gap-4"
            >
              {[
                { icon: Mail, label: 'Email', value: 'raymard@email.com' },
                { icon: Github, label: 'GitHub', value: 'github.com/raymard' },
                { icon: Linkedin, label: 'LinkedIn', value: 'linkedin.com/in/raymard' },
              ].map(contact => (
                <Card key={contact.label} className="w-72 hover:shadow-md transition-shadow">
                  <CardContent className="p-5 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <contact.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">{contact.label}</p>
                      <p className="text-sm font-medium">{contact.value}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </motion.div>
          </div>
        </section>
      </main>

      {/* ===== FOOTER ===== */}
      <footer className="border-t py-8 mt-auto">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()}&nbsp;<span className="font-semibold">Raymard</span>. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <button
              onClick={() => scrollTo('#home')}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Back to top
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}