export type Any = any;
export type AnyObject = Record<string, any>;

export type Order = 'asc' | 'desc';
export type Period = 'today' | 'yesterday' | 'week' | 'month' | '6month' | 'custom' | '30days' | '7days'

export type Id = number | string;
export type TimeFrame = 'week' | 'month' | 'year'

export type HotelGroupMoodRatingType = {
  hotel_id: number,
  mood_rating: number
}
