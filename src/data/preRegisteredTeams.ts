import type { CategoryId } from '../types';

/** Команды из таблицы заявок на турнир День рождения АРТ КВАДРАТА */
export const PRE_REGISTERED_TEAMS: Record<CategoryId, readonly string[]> = {
  youth: [
    'ФК Уфа',
    'Михаил- бульдозер сбил',
    'Нижегородские львы',
    'Короли Химика',
    'БК Чемпион',
    'Камни',
    'Rampage',
    'Мопсы',
    'Газмяс',
    'Филадельфия',
  ],
  men: [
    '5050',
    'URMT',
    'Юрматы',
    'RILI Basket',
    'Young',
    'Уфада баскетбол жестко',
    'Чапаевск',
    'Американцы',
  ],
};
