window.processChartData = function (rawSource) {
  const model = rawSource.buildInput.model;
  const ONE_DAY = 86400000;

  // OFFSET: Set to 2 days to ensure a ~25px gap from the Y-axis border
  const OFFSET = ONE_DAY * 2;
  const X_SPLITS = 10;

  window.bar1Raw = model.bars[0].data.filter((d) => d[1] !== null);
  window.bar2Raw = model.bars[1].data.filter((d) => d[1] !== null);
  window.rangeRaw = model.range.map((r) => [r[0], r[2], r[1]]);

  const firstTs = window.bar1Raw[0][0];
  const lastActualTs = window.bar2Raw[window.bar2Raw.length - 1][0];

  let totalDays = Math.ceil((lastActualTs - firstTs) / ONE_DAY) + 20;
  while (totalDays % X_SPLITS !== 0) totalDays++;

  window.chartConfig = {
    startTs: firstTs - OFFSET,
    endTs: firstTs + totalDays * ONE_DAY + OFFSET,
    xInterval: (totalDays / X_SPLITS) * ONE_DAY,
  };

  window.alignedData = Array.from({ length: totalDays + 1 }, (_, i) => {
    const ts = firstTs + i * ONE_DAY;
    const v1 = (window.bar1Raw.find((d) => d[0] === ts) || [])[1] || 0;
    const v2 = (window.bar2Raw.find((d) => d[0] === ts) || [])[1] || 0;
    let rMatch =
      [...window.rangeRaw].reverse().find((r) => r[0] <= ts) ||
      window.rangeRaw[0];
    return [ts, v1, v2, v1 + v2, rMatch[1], rMatch[2]];
  });

  const peakValue = Math.max(...window.alignedData.map((d) => d[3]));
  const rawMax = peakValue * 1.2;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawMax)));
  const yInterval = rawMax / magnitude < 2 ? magnitude / 5 : magnitude;

  window.chartConfig.yInterval = yInterval;
  window.chartConfig.cleanYMax = Math.ceil(rawMax / yInterval) * yInterval;
  window.chartConfig.peakValue = peakValue;
};
