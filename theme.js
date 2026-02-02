// Seabo Frontend Analysis Report - Theme Management
// Handles theme switching and persistence across all pages

(function() {
    'use strict';

    const THEME_STORAGE_KEY = 'seabo-report-theme';

    /**
     * Get the user's preferred theme
     * Checks localStorage first, then falls back to system preference
     */
    function getPreferredTheme() {
        const stored = localStorage.getItem(THEME_STORAGE_KEY);
        if (stored && (stored === 'light' || stored === 'dark')) {
            return stored;
        }
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    /**
     * Apply and persist the theme
     */
    function setTheme(theme) {
        if (theme !== 'light' && theme !== 'dark') {
            console.warn('Invalid theme:', theme);
            return;
        }
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem(THEME_STORAGE_KEY, theme);

        // Update Chart.js charts if present
        if (window.Chart) {
            updateChartColors(theme);
        }
    }

    /**
     * Toggle between light and dark themes
     */
    function toggleTheme() {
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        const newTheme = current === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
    }

    /**
     * Update Chart.js colors for theme
     */
    function updateChartColors(theme) {
        const textColor = theme === 'dark' ? '#ffffff' : '#333333';
        const gridColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';

        Chart.defaults.color = textColor;
        Chart.defaults.borderColor = gridColor;

        // Refresh all existing charts
        Object.values(Chart.instances || {}).forEach(chart => {
            if (chart.options.scales) {
                Object.values(chart.options.scales).forEach(scale => {
                    if (scale.ticks) scale.ticks.color = textColor;
                    if (scale.grid) scale.grid.color = gridColor;
                });
            }
            if (chart.options.plugins && chart.options.plugins.legend) {
                chart.options.plugins.legend.labels.color = textColor;
            }
            chart.update('none');
        });
    }

    /**
     * Initialize theme on page load
     */
    function initTheme() {
        setTheme(getPreferredTheme());
    }

    // Make functions globally available
    window.reportTheme = {
        get: getPreferredTheme,
        set: setTheme,
        toggle: toggleTheme,
        init: initTheme
    };

    // Also expose individual functions for backwards compatibility
    window.getPreferredTheme = getPreferredTheme;
    window.setTheme = setTheme;
    window.toggleTheme = toggleTheme;

    // Initialize theme immediately (before DOM loads to prevent flash)
    initTheme();

    // Listen for system theme changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        // Only auto-switch if user hasn't set a preference
        if (!localStorage.getItem(THEME_STORAGE_KEY)) {
            setTheme(e.matches ? 'dark' : 'light');
        }
    });
})();
