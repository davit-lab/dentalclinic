import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

interface TeamCardProps {
  name: string;
  role: string;
  image: string;
  href: string;
}

export default function TeamCard({ name, role, image, href }: TeamCardProps) {
  return (
    <Link to={href} className="group">
      <div className="space-y-6">
        <div className="aspect-[4/5] rounded-3xl overflow-hidden bg-brand-bg">
          <motion.img
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.6 }}
            src={image}
            alt={name}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="space-y-1">
          <h6 className="text-xl font-bold text-brand-dark group-hover:text-brand-primary transition-colors">
            {name}
          </h6>
          <p className="text-brand-muted">{role}</p>
        </div>
      </div>
    </Link>
  );
}
