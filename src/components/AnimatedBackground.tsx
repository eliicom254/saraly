import React, { useEffect, useState } from 'react';
import { DollarSign, TrendingUp, TrendingDown, PiggyBank, CreditCard, Coins, Smile, Frown, Meh } from 'lucide-react';

interface FloatingIcon {
  id: number;
  Icon: React.ComponentType<any>;
  x: number;
  y: number;
  size: number;
  speed: number;
  direction: number;
  color: string;
  opacity: number;
}

interface CartoonCharacter {
  id: number;
  type: 'happy' | 'sad' | 'neutral';
  x: number;
  y: number;
  size: number;
  speed: number;
  direction: number;
  bouncePhase: number;
  expression: React.ComponentType<any>;
  color: string;
}
const AnimatedBackground: React.FC = () => {
  const [icons, setIcons] = useState<FloatingIcon[]>([]);
  const [characters, setCharacters] = useState<CartoonCharacter[]>([]);

  const iconTypes = [
    { Icon: DollarSign, colors: ['text-green-400', 'text-green-500', 'text-green-600'] },
    { Icon: TrendingUp, colors: ['text-blue-400', 'text-blue-500', 'text-blue-600'] },
    { Icon: TrendingDown, colors: ['text-red-400', 'text-red-500', 'text-red-600'] },
    { Icon: PiggyBank, colors: ['text-pink-400', 'text-pink-500', 'text-pink-600'] },
    { Icon: CreditCard, colors: ['text-purple-400', 'text-purple-500', 'text-purple-600'] },
    { Icon: Coins, colors: ['text-yellow-400', 'text-yellow-500', 'text-yellow-600'] }
  ];

  const characterTypes = [
    { type: 'happy' as const, expression: Smile, colors: ['text-green-500', 'text-blue-500', 'text-purple-500'] },
    { type: 'sad' as const, expression: Frown, colors: ['text-red-500', 'text-orange-500', 'text-pink-500'] },
    { type: 'neutral' as const, expression: Meh, colors: ['text-gray-500', 'text-indigo-500', 'text-teal-500'] }
  ];
  useEffect(() => {
    const createIcon = (id: number): FloatingIcon => {
      const iconType = iconTypes[Math.floor(Math.random() * iconTypes.length)];
      const color = iconType.colors[Math.floor(Math.random() * iconType.colors.length)];
      
      return {
        id,
        Icon: iconType.Icon,
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        size: Math.random() * 20 + 15, // 15-35px
        speed: Math.random() * 0.5 + 0.2, // 0.2-0.7
        direction: Math.random() * Math.PI * 2,
        color,
        opacity: Math.random() * 0.3 + 0.1 // 0.1-0.4
      };
    };

    const createCharacter = (id: number): CartoonCharacter => {
      const charType = characterTypes[Math.floor(Math.random() * characterTypes.length)];
      const color = charType.colors[Math.floor(Math.random() * charType.colors.length)];
      
      return {
        id,
        type: charType.type,
        x: Math.random() * (window.innerWidth - 60),
        y: Math.random() * (window.innerHeight - 60),
        size: Math.random() * 25 + 30, // 30-55px
        speed: Math.random() * 0.3 + 0.1, // 0.1-0.4 (slower than icons)
        direction: Math.random() * Math.PI * 2,
        bouncePhase: Math.random() * Math.PI * 2,
        expression: charType.expression,
        color
      };
    };
    // Create initial icons
    const initialIcons = Array.from({ length: 12 }, (_, i) => createIcon(i));
    setIcons(initialIcons);

    // Create initial characters
    const initialCharacters = Array.from({ length: 6 }, (_, i) => createCharacter(i));
    setCharacters(initialCharacters);
    const animateIcons = () => {
      setIcons(prevIcons => 
        prevIcons.map(icon => {
          let newX = icon.x + Math.cos(icon.direction) * icon.speed;
          let newY = icon.y + Math.sin(icon.direction) * icon.speed;
          let newDirection = icon.direction;

          // Bounce off edges
          if (newX <= 0 || newX >= window.innerWidth - icon.size) {
            newDirection = Math.PI - icon.direction;
            newX = Math.max(0, Math.min(window.innerWidth - icon.size, newX));
          }
          if (newY <= 0 || newY >= window.innerHeight - icon.size) {
            newDirection = -icon.direction;
            newY = Math.max(0, Math.min(window.innerHeight - icon.size, newY));
          }

          // Add slight randomness to direction
          newDirection += (Math.random() - 0.5) * 0.1;

          return {
            ...icon,
            x: newX,
            y: newY,
            direction: newDirection
          };
        })
      );

      // Animate characters
      setCharacters(prevCharacters => 
        prevCharacters.map(character => {
          let newX = character.x + Math.cos(character.direction) * character.speed;
          let newY = character.y + Math.sin(character.direction) * character.speed;
          let newDirection = character.direction;
          let newBouncePhase = character.bouncePhase + 0.1;

          // Bounce off edges
          if (newX <= 0 || newX >= window.innerWidth - character.size) {
            newDirection = Math.PI - character.direction;
            newX = Math.max(0, Math.min(window.innerWidth - character.size, newX));
          }
          if (newY <= 0 || newY >= window.innerHeight - character.size) {
            newDirection = -character.direction;
            newY = Math.max(0, Math.min(window.innerHeight - character.size, newY));
          }

          // Add slight randomness to direction
          newDirection += (Math.random() - 0.5) * 0.05;

          return {
            ...character,
            x: newX,
            y: newY,
            direction: newDirection,
            bouncePhase: newBouncePhase
          };
        })
      );
    };

    const interval = setInterval(animateIcons, 50);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Floating Icons */}
      {icons.map(icon => {
        const { Icon, x, y, size, color, opacity, id } = icon;
        return (
          <div
            key={id}
            className={`absolute transition-all duration-100 ${color}`}
            style={{
              left: `${x}px`,
              top: `${y}px`,
              opacity,
              transform: `scale(${size / 20})`,
            }}
          >
            <Icon className="w-5 h-5 drop-shadow-sm" />
          </div>
        );
      })}
      
      {/* Cartoon Characters */}
      {characters.map(character => {
        const { expression: Expression, x, y, size, color, id, bouncePhase } = character;
        const bounceOffset = Math.sin(bouncePhase) * 3; // Gentle bounce effect
        
        return (
          <div
            key={`character-${id}`}
            className={`absolute transition-all duration-100 ${color}`}
            style={{
              left: `${x}px`,
              top: `${y + bounceOffset}px`,
              transform: `scale(${size / 40})`,
            }}
          >
            {/* Character Body */}
            <div className="relative">
              {/* Head */}
              <div className="w-10 h-10 bg-current rounded-full opacity-20 relative">
                {/* Face */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <Expression className="w-6 h-6 opacity-80" />
                </div>
                {/* Eyes */}
                <div className="absolute top-2 left-2 w-1 h-1 bg-current rounded-full opacity-60" />
                <div className="absolute top-2 right-2 w-1 h-1 bg-current rounded-full opacity-60" />
              </div>
              
              {/* Body */}
              <div className="w-6 h-8 bg-current rounded-full opacity-15 mx-auto -mt-2" />
              
              {/* Arms */}
              <div className="absolute top-4 -left-1 w-3 h-1 bg-current rounded-full opacity-15 rotate-45" />
              <div className="absolute top-4 -right-1 w-3 h-1 bg-current rounded-full opacity-15 -rotate-45" />
              
              {/* Legs */}
              <div className="absolute bottom-0 left-1 w-1 h-4 bg-current rounded-full opacity-15" />
              <div className="absolute bottom-0 right-1 w-1 h-4 bg-current rounded-full opacity-15" />
              
              {/* Money symbol floating above */}
              <div 
                className="absolute -top-6 left-1/2 transform -translate-x-1/2 opacity-40"
                style={{
                  transform: `translateX(-50%) translateY(${Math.sin(bouncePhase * 1.5) * 2}px)`
                }}
              >
                <DollarSign className="w-3 h-3" />
              </div>
            </div>
          </div>
        );
      })}
      
      {/* Floating money particles */}
      <div className="absolute inset-0">
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={`particle-${i}`}
            className="absolute animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${3 + Math.random() * 2}s`
            }}
          >
            <div className={`w-1 h-1 rounded-full opacity-30 ${
              i % 3 === 0 ? 'bg-green-400' : 
              i % 3 === 1 ? 'bg-blue-400' : 'bg-purple-400'
            }`} />
          </div>
        ))}
      </div>

      {/* Gradient overlay for better text readability */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/85 via-white/70 to-white/85" />
    </div>
  );
};

export default AnimatedBackground;