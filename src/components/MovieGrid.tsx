import React from "react";
import MovieCard from "./MovieCard";
import { motion } from "framer-motion";

interface Movie {
  id: number;
  title: string;
  posterUrl: string;
}

interface MovieGridProps {
  movies: Movie[];
  onMovieClick: (movieId: number) => void;
}

const MovieGrid: React.FC<MovieGridProps> = ({ movies, onMovieClick }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
    >
      {movies.map((movie) => (
        <MovieCard
          key={movie.id}
          title={movie.title}
          posterUrl={movie.posterUrl}
          onClick={() => onMovieClick(movie.id)}
        />
      ))}
    </motion.div>
  );
};

export default MovieGrid;