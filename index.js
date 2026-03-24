/**
 * --- INDEX.JS ---
 * Orchestrates the data flow between selection, processing, and rendering.
 */

(function () {
  const chartDom = document.getElementById("chart-container");
  const myChart = echarts.init(chartDom);
  const selector = document.getElementById("data-selector");

  /**
   * Main function to refresh the chart
   * @param {Object} dataSet - The raw data object (window.dataSet1 or dataSet2)
   */
  function renderSelectedChart(dataSet) {
    if (!dataSet) {
      console.error("No data set found!");
      return;
    }

    // 1. Re-run the math logic in processing.js
    // This updates window.alignedData, chartConfig, etc.
    window.processChartData(dataSet);

    // 2. Generate the ECharts option object from options.js
    const option = window.getChartOption(dataSet);

    // 3. Update the chart
    // 'notMerge: true' is critical here: it wipes the old data entirely
    // so the axes scale correctly for the new data.
    myChart.setOption(option, true);
  }

  // --- EVENT LISTENERS ---

  // Handle Dropdown Changes
  selector.addEventListener("change", function (e) {
    const selectedSource =
      e.target.value === "1" ? window.dataSet1 : window.dataSet2;
    renderSelectedChart(selectedSource);
  });

  // Handle Window Resize
  window.addEventListener("resize", function () {
    myChart.resize();
  });

  // --- INITIAL LOAD ---
  renderSelectedChart(window.dataSet1);
  requestAnimationFrame(() => myChart.resize());
  window.addEventListener("load", () => myChart.resize());
})();
