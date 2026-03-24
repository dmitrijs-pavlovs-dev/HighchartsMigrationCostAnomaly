/**
 * --- RENDERERS.JS ---
 */
window.chartHelpers = {
  // ... (paramsToHtmlRow stays the same)

  renderCustomBar: (params, api) => {
    const x = api.coord([api.value(0), 0])[0];
    const yBase = api.coord([0, 0])[1];
    const yPink = api.coord([0, api.value(1)])[1];
    const yDark = api.coord([0, api.value(1) + api.value(2)])[1];

    const ONE_DAY = 86400000;
    // Get the actual available pixel width for one full day
    const fullSlotWidth = api.size([ONE_DAY, 0])[0];

    // THE FIX: Instead of a ratio, subtract fixed pixels for the gap
    // This guarantees at least a 4px gap between bars
    let w = fullSlotWidth - 4;

    // Constraints to keep bars looking professional
    if (w > 40) w = 30; // Don't let them get too fat on wide screens
    if (w < 2) w = 2; // Don't let them disappear on tiny screens

    return {
      type: "group",
      children: [
        {
          type: "rect",
          shape: {
            x: x - w / 2,
            y: yPink,
            width: w,
            height: Math.max(0, yBase - yPink),
          },
          style: { fill: "#E4A3F5" },
          emphasis: { style: { fill: "#F2C7FB" } },
        },
        {
          type: "rect",
          shape: {
            x: x - w / 2,
            y: yDark,
            width: w,
            height: Math.max(0, yPink - yDark),
          },
          style: { fill: "#461254" },
          emphasis: { style: { fill: "#6A2B7A" } },
        },
      ],
    };
  },
};
