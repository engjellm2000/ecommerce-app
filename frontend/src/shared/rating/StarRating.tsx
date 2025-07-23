import { FC, ReactElement, useEffect, useState } from 'react';
import { FaRegStar, FaStar } from 'react-icons/fa';
import { IStarRatingProps } from '../shared.interface';

const StarRating: FC<IStarRatingProps> = ({ value, size = 24, setReviewRating }): ReactElement => {
  const [numberOfStars] = useState<number[]>([...Array(5).keys()].map((index: number) => index + 1));
  const [rating, setRating] = useState<number>(0);
  const [hoveredRating, setHoveredRating] = useState<number>(0);

  useEffect(() => {
    if (value) {
      setRating(value);
    }
  }, [value]);

  const handleClick = (index: number): void => {
    if (!value && setReviewRating) {
      setRating(index);
      setReviewRating(index);
    }
  };

  return (
    <div className="flex items-center gap-1">
      {numberOfStars.map((index: number) => (
        <button
          key={index}
          className={`relative flex items-center justify-center focus:outline-none transition-all duration-100 ${
            !value && setReviewRating ? 'cursor-pointer' : 'cursor-default'
          }`}
          onClick={() => handleClick(index)}
          onMouseEnter={() => !value && setReviewRating && setHoveredRating(index)}
          onMouseLeave={() => !value && setReviewRating && setHoveredRating(0)}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleClick(index)}
          aria-label={`Rate ${index} out of 5 stars`}
          disabled={!!value || !setReviewRating}
        >
          {/* Filled Star - Fiverr-style yellow */}
          <FaStar
            size={size}
            className={`absolute text-yellow-400 transition-all duration-100 ${
              index <= (hoveredRating || rating) ? 'opacity-100 scale-105' : 'opacity-0'
            } ${index <= rating && !hoveredRating ? 'opacity-100' : ''}`}
            style={{ textShadow: '0 0 1px rgba(0,0,0,0.1)' }}
          />
          {/* Empty Star - Fiverr-style light gray */}
          <FaRegStar
            size={size}
            className={`text-gray-300 transition-all duration-100 ${
              index <= (hoveredRating || rating) ? 'opacity-0' : 'opacity-100'
            } ${index <= rating && !hoveredRating ? 'opacity-0' : ''}`}
          />
        </button>
      ))}
    </div>
  );
};

export default StarRating;