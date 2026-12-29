interface convertMonthDurationProps {
  start: string;
  end: string;
}

export const convertMonthDuration = ({
  start,
  end,
}: convertMonthDurationProps) => {
  const months = [
    "january",
    "february",
    "march",
    "april",
    "may",
    "june",
    "july",
    "august",
    "september",
    "october",
    "november",
    "december",
  ];

  const splitStart = start.split(" ");
  const splitEnd = end.split(" ");

  const monthStart =
    months.findIndex((val) => val === splitStart[0].toLowerCase()) + 1;
  const monthEnd =
    months.findIndex((val) => val === splitEnd[0].toLowerCase()) + 1;

  const monthNow = new Date().getMonth() + 1;
  const yearNow = new Date().getFullYear();

  const startYear = Number(splitStart[1]);
  const endYear = splitEnd[1] ? Number(splitEnd[1]) : yearNow;
  const effectiveEndMonth = monthEnd === 0 ? monthNow : monthEnd;

  const totalMonths = Math.max(
    0,
    (endYear - startYear) * 12 + (effectiveEndMonth - monthStart)
  );

  return {
    year: Math.floor(totalMonths / 12),
    month: totalMonths % 12,
  };
};
