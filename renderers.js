/**
 * --- RENDERERS.JS ---
 * Handles custom bar drawing logic and tooltip row formatting.
 */
window.chartHelpers = {
  /**
   * Helper to create standard HTML rows for tooltips
   */
  paramsToHtmlRow: (color, name, value, isSquare = false) => {
    const radius = isSquare ? "2px" : "50%";
    return `<div style="display: flex; align-items: center; justify-content: space-between; margin-top: 5px;">
        <div style="display: flex; align-items: center;">
          <span style="display:inline-block;margin-right:8px;border-radius:${radius};width:10px;height:10px;background-color:${color};"></span>
          <span style="color: #666; font-size: 12px;">${name}</span>
        </div>
        <span style="font-weight: bold; font-size: 12px; margin-left: 20px;">${value}</span>
      </div>`;
  },

  /**
   * Custom renderer for the stacked cost bars
   */
  renderCustomBar: (params, api) => {
    // 1. Get current pixel coordinates
    const x = api.coord([api.value(0), 0])[0];
    const yBase = api.coord([0, 0])[1];
    const yPink = api.coord([0, api.value(1)])[1];
    const yDark = api.coord([0, api.value(1) + api.value(2)])[1];

    // 2. CALCULATE DYNAMIC WIDTH WITH FIXED PIXEL GAP
    const ONE_DAY = 86400000;
    const fullSlotWidth = api.size([ONE_DAY, 0])[0];

    // Subtracting a fixed 4px ensures a gap exists even when zoomed out.
    // If you want wider gaps, increase this number (e.g., - 6 or - 8).
    let w = fullSlotWidth - 4;

    // 3. CONSTRAINTS
    // Prevent bars from getting comically wide on large screens
    if (w > 30) w = 25;
    // Prevent bars from disappearing entirely on small screens
    if (w < 3) w = 3;

    return {
      type: "group",
      children: [
        {
          // BOTTOM SECTION: Cost at time of detection (Pink)
          type: "rect",
          shape: {
            x: x - w / 2,
            y: yPink,
            width: w,
            height: Math.max(0, yBase - yPink),
          },
          style: {
            fill: "#E4A3F5",
          },
          emphasis: {
            style: { fill: "#F2C7FB" }, // Lighter highlight
          },
        },
        {
          // TOP SECTION: Cost since time of detection (Dark Purple)
          type: "rect",
          shape: {
            x: x - w / 2,
            y: yDark,
            width: w,
            height: Math.max(0, yPink - yDark),
          },
          style: {
            fill: "#461254",
          },
          emphasis: {
            style: { fill: "#6A2B7A" }, // Lighter highlight
          },
        },
      ],
    };
  },
};
