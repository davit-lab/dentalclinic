import { motion } from 'motion/react';

interface TestimonialCardProps {
  quote: string;
  author: string;
  role: string;
  image: string;
}

export default function TestimonialCard({ quote, author, role, image }: TestimonialCardProps) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-brand-bg p-10 rounded-3xl space-y-8 border border-black/5"
    >
      <h4 className="text-2xl font-bold tracking-tight text-brand-dark leading-snug">
        {quote}
      </h4>
      <div className="flex items-center gap-4">
        <img
          src={image}
          alt={author}
          className="w-12 h-12 rounded-full object-cover shadow-lg"
        />
        <div>
          <h6 className="font-bold text-brand-dark">{author}</h6>
          <p className="text-sm text-brand-muted">{role}</p>
        </div>
      </div>
    </motion.div>
  );
}
