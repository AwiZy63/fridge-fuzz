import { Redirect } from 'expo-router';
import React from 'react';
import { useGame } from '../game/GameProvider';
import { useLanguage } from '../i18n/useLanguage';
import { GameScreen } from '../ui/GameScreen';

export default function GameRoute() {
  useLanguage();
  const game = useGame();
  if (!game.state) return <Redirect href="/" />;
  return <GameScreen game={game} state={game.state} />;
}
