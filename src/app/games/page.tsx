export const dynamic = 'force-dynamic';
export const revalidate = 0;

import React from 'react';
import RoadTripGames from '@/components/games/RoadTripGames';

export const metadata = {
  title: 'Bus Games & Road Trip Companion | Himalayan Escape',
  description: 'Interactive road trip games for the 14-hour drive to Kasol & Manali. Play Mountain Bus Bingo, Himachal Lore Trivia Quiz, and Bus Cabin Antakshari with your row friends.',
};

export default function GamesPage() {
  return (
    <div className="w-full min-h-screen py-10 bg-[#F7F5EF] text-[#171918]">
      <RoadTripGames />
    </div>
  );
}
