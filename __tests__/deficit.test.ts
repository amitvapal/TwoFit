import { calculateBMR, calculateTDEE, calculateDailyDeficit } from '../lib/deficit';

describe('calculateBMR (Mifflin-St Jeor)', () => {
  it('matches known male reference (180lb, 70in, 30y)', () => {
    // 180 lb ≈ 81.6466 kg, 70 in ≈ 177.8 cm
    // 10*81.6466 + 6.25*177.8 - 5*30 + 5 = 816.466 + 1111.25 - 150 + 5 = 1782.716
    const bmr = calculateBMR({ weightLbs: 180, heightInches: 70, age: 30 });
    expect(bmr).toBeCloseTo(1782.72, 1);
  });

  it('female formula subtracts 161 instead of +5 vs male', () => {
    const male = calculateBMR({ weightLbs: 150, heightInches: 65, age: 28, sex: 'male' });
    const female = calculateBMR({ weightLbs: 150, heightInches: 65, age: 28, sex: 'female' });
    expect(male - female).toBeCloseTo(166, 5);
  });

  it('defaults to male formula when sex is not provided', () => {
    const def = calculateBMR({ weightLbs: 150, heightInches: 65, age: 28 });
    const male = calculateBMR({ weightLbs: 150, heightInches: 65, age: 28, sex: 'male' });
    expect(def).toBe(male);
  });

  it('BMR decreases with age', () => {
    const young = calculateBMR({ weightLbs: 170, heightInches: 68, age: 25 });
    const old = calculateBMR({ weightLbs: 170, heightInches: 68, age: 60 });
    expect(young).toBeGreaterThan(old);
    expect(young - old).toBeCloseTo(5 * (60 - 25), 5);
  });

  it('BMR increases with weight', () => {
    const light = calculateBMR({ weightLbs: 140, heightInches: 68, age: 30 });
    const heavy = calculateBMR({ weightLbs: 200, heightInches: 68, age: 30 });
    expect(heavy).toBeGreaterThan(light);
  });
});

describe('calculateTDEE', () => {
  it('returns BMR when no active or workout calories', () => {
    expect(calculateTDEE({ bmr: 1800 })).toBe(1800);
  });

  it('adds active and workout calories to BMR', () => {
    expect(calculateTDEE({ bmr: 1800, activeCalories: 300, workoutCalories: 400 }))
      .toBe(2500);
  });

  it('handles only active calories', () => {
    expect(calculateTDEE({ bmr: 1500, activeCalories: 250 })).toBe(1750);
  });
});

describe('calculateDailyDeficit', () => {
  it('returns positive number when caloriesIn < tdee', () => {
    expect(calculateDailyDeficit({ tdee: 2500, caloriesIn: 2000 })).toBe(500);
  });

  it('returns negative number (surplus) when caloriesIn > tdee', () => {
    expect(calculateDailyDeficit({ tdee: 2000, caloriesIn: 2500 })).toBe(-500);
  });

  it('returns 0 at maintenance', () => {
    expect(calculateDailyDeficit({ tdee: 2200, caloriesIn: 2200 })).toBe(0);
  });
});
