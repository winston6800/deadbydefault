
export const getTodayDateString = () => {
  return new Date().toISOString().split('T')[0];
};

export const getPastDates = (days: number) => {
  const dates = [];
  for (let i = 0; i < days; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dates.push(d.toISOString().split('T')[0]);
  }
  return dates.reverse();
};

export const calculateStreak = (logs: Record<string, boolean>) => {
  let currentStreak = 0;
  let maxStreak = 0;
  let running = 0;
  
  // Sort keys to calculate over time
  const sortedDates = Object.keys(logs).sort();
  if (sortedDates.length === 0) return { current: 0, max: 0 };

  // Calculate Max Streak
  // We need to check every day from the first log to today
  const firstLog = new Date(sortedDates[0]);
  const today = new Date();
  const iter = new Date(firstLog);
  
  while (iter <= today) {
    const dStr = iter.toISOString().split('T')[0];
    if (logs[dStr]) {
      running++;
      maxStreak = Math.max(maxStreak, running);
    } else {
      running = 0;
    }
    iter.setDate(iter.getDate() + 1);
  }

  // Calculate Current Streak (working backwards from today)
  let currRunning = 0;
  const backIter = new Date();
  
  // Check if today is done. If not, check if yesterday was done.
  // A streak ends if a day is skipped.
  while (true) {
    const dStr = backIter.toISOString().split('T')[0];
    if (logs[dStr]) {
      currRunning++;
    } else {
      // If we haven't logged today yet, the streak might still be alive from yesterday
      const todayStr = new Date().toISOString().split('T')[0];
      if (dStr === todayStr) {
         // Skip today and check yesterday
      } else {
        break;
      }
    }
    backIter.setDate(backIter.getDate() - 1);
  }
  
  return { current: currRunning, max: maxStreak };
};
