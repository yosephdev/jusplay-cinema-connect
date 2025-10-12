import React from "react";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";

interface MovieCardProps {
  title: string;
  posterUrl: string;
  onClick: () => void;
}

const MovieCard: React.FC<MovieCardProps> = ({ title, posterUrl, onClick }) => {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="cursor-pointer"
    >
      <Card
        onClick={onClick}
        className="relative overflow-hidden rounded-lg transition-shadow hover:shadow-xl"
      >
        <div className="aspect-[2/3] w-full">
          <img
            src={posterUrl}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
            loading="lazy"
          />
        </div>
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
          <h3 className="text-sm font-medium text-white line-clamp-2">{title}</h3>
        </div>
      </Card>
    </motion.div>
  );
};

export default MovieCard;