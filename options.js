/**
 * --- OPTIONS.JS ---
 */
window.getChartOption = function (rawSource) {
  const model = rawSource.buildInput.model;
  const marks = model.marks || [];
  const anomalyMark = marks.find((m) => m.role === "anomaly");
  const anomalyDate = anomalyMark ? anomalyMark.xMs : 0;

  const lastDataTs =
    window.bar2Raw && window.bar2Raw.length > 0
      ? window.bar2Raw[window.bar2Raw.length - 1][0]
      : window.bar1Raw[window.bar1Raw.length - 1][0];

  const rangeColor = "#E8EBAF";
  const pointerGrey = "#ccc";
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  return {
    animation: false,
    grid: {
      left: 80,
      right: 40,
      top: 80,
      bottom: 60,
      containLabel: true,
      z: 0,
    },

    tooltip: {
      trigger: "axis",
      axisPointer: {
        type: "line",
        z: 0,
        lineStyle: { type: "solid", color: pointerGrey, width: 1, opacity: 1 },
      },
      backgroundColor: "rgba(255, 255, 255, 0.98)",
      formatter: (params) => {
        const customPoint = params.find(
          (p) => p.seriesName === "Stacked Costs",
        );
        if (!customPoint || !customPoint.value) return "";
        const [ts, pink, dark, total, rHigh, rLow] = customPoint.value;
        if (ts > lastDataTs) return "";

        const dateStr = new Date(ts).toLocaleDateString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        });

        let html = `<div style="font-weight:bold; font-size:13px; margin-bottom:8px; border-bottom:1px solid #eee; padding-bottom:5px;">${dateStr}</div>`;
        html += window.chartHelpers.paramsToHtmlRow(
          rangeColor,
          "Normal range",
          `${rLow.toFixed(2)} - ${rHigh.toFixed(2)}`,
          true,
        );
        if (pink > 0)
          html += window.chartHelpers.paramsToHtmlRow(
            "#E4A3F5",
            "Cost at time of detection",
            `$${pink.toFixed(2)}`,
          );
        if (dark > 0)
          html += window.chartHelpers.paramsToHtmlRow(
            "#461254",
            "Cost since time of detection",
            `$${dark.toFixed(2)}`,
          );
        if (total > 0) {
          html += `<div style="margin-top:8px; border-top:1px dashed #ddd; padding-top:5px; display:flex; justify-content:space-between;">
              <span style="font-weight:bold; font-size:12px;">Total Cost</span>
              <span style="font-weight:bold; font-size:12px;">$${total.toFixed(
                2,
              )}</span>
            </div>`;
        }
        return `<div style="min-width: 240px; font-family: sans-serif;">${html}</div>`;
      },
    },

    legend: {
      bottom: 0,
      selectedMode: false,
      data: [
        { name: "Cost at time of detection", icon: "circle" },
        { name: "Cost since time of detection", icon: "circle" },
        {
          name: "Normal range",
          icon: "roundRect",
          itemStyle: { color: rangeColor },
        },
      ],
    },

    xAxis: {
      type: "value",
      min: window.chartConfig.startTs,
      max: window.chartConfig.endTs,
      interval: window.chartConfig.xInterval,
      axisPointer: {
        show: true,
        type: "line",
        snap: true,
        label: { show: false },
        triggerTooltip: true,
        lineStyle: {
          color: (cb) => {
            const val =
              cb.value ||
              (cb.seriesData && cb.seriesData[0]
                ? cb.seriesData[0].value[0]
                : 0);
            return val > lastDataTs ? "transparent" : pointerGrey;
          },
        },
      },
      axisLabel: {
        formatter: (v) => {
          const d = new Date(v);
          return `${d.getUTCDate()} ${months[d.getUTCMonth()]}`;
        },
        color: "#999",
      },
      splitLine: { show: false },
    },

    yAxis: {
      type: "value",
      min: 0,
      max: window.chartConfig.cleanYMax,
      interval: window.chartConfig.yInterval,
      splitLine: {
        show: true,
        lineStyle: { type: "solid", color: "#f0f0f0", width: 1 },
      },
      axisLabel: {
        color: "#999",
        formatter: (v) =>
          v >= 1000 ? "$" + (v / 1000).toFixed(0) + "K" : "$" + v,
      },
    },

    series: [
      {
        name: "Normal range",
        type: "line",
        symbol: "none",
        silent: true,
        emphasis: { disabled: true },
        areaStyle: { color: rangeColor, opacity: 0.6 },
        lineStyle: { width: 0 },
        data: window.rangeRaw,
        z: 1,
      },
      {
        name: "Range High",
        type: "line",
        symbol: "circle",
        symbolSize: 14,
        showSymbol: false,
        silent: true,
        legendHoverLink: false,
        emphasis: { disabled: true },
        itemStyle: {
          color: rangeColor,
          borderColor: "#fff",
          borderWidth: 2,
          shadowBlur: 20,
          shadowColor: "rgba(200, 209, 72, 0.8)",
        },
        lineStyle: { width: 0 },
        data: window.alignedData.map((d) =>
          d[0] > lastDataTs ? [d[0], null] : [d[0], d[4]],
        ),
        z: 2,
      },
      {
        name: "Range Low",
        type: "line",
        symbol: "circle",
        symbolSize: 14,
        showSymbol: false,
        silent: true,
        legendHoverLink: false,
        emphasis: { disabled: true },
        itemStyle: {
          color: rangeColor,
          borderColor: "#fff",
          borderWidth: 2,
          shadowBlur: 20,
          shadowColor: "rgba(200, 209, 72, 0.8)",
        },
        lineStyle: { width: 0 },
        data: window.alignedData.map((d) =>
          d[0] > lastDataTs ? [d[0], null] : [d[0], d[5]],
        ),
        z: 2,
      },
      {
        name: "Stacked Costs",
        type: "custom",
        renderItem: window.chartHelpers.renderCustomBar,
        dimensions: ["ts", "v1", "v2", "total", "rHigh", "rLow"],
        encode: { x: 0, y: 3 },
        data: window.alignedData,
        emphasis: { disabled: false, focus: "none" },
        z: 3,
        markPoint: {
          data: [
            {
              coord: [anomalyDate, window.chartConfig.peakValue],
              label: {
                show: true,
                formatter: "Anomaly detected",
                fontWeight: "bold",
                color: "#333",
              },
            },
          ],
        },
      },
      {
        name: "Cost at time of detection",
        type: "bar",
        itemStyle: { color: "#E4A3F5" },
        data: [],
      },
      {
        name: "Cost since time of detection",
        type: "bar",
        itemStyle: { color: "#461254" },
        data: [],
      },
    ],
  };
};
