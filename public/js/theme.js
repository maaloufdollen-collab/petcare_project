// ==========================================
// APPEARANCE SETTINGS
// ==========================================

(function () {

    const storageKey = 'petcare-theme';

    const systemTheme = window.matchMedia(
        '(prefers-color-scheme: dark)'
    );

    const validThemes = ['system', 'light', 'dark'];

    let selectedTheme = 'system';

    // Retrieve the saved preference.

    try {

        const savedTheme = localStorage.getItem(storageKey);

        if (validThemes.includes(savedTheme)) {
            selectedTheme = savedTheme;
        }

    } catch (err) {
        console.warn('Theme preference unavailable');
    }

    // Apply the selected appearance.

    function applyTheme() {

        let actualTheme = selectedTheme;

        if (selectedTheme === 'system') {

            actualTheme = systemTheme.matches
                ? 'dark'
                : 'light';
        }

        document.documentElement.setAttribute(
            'data-theme',
            actualTheme
        );
    }

    // Apply the theme immediately.

    applyTheme();

    // Detect changes in the device appearance.

    systemTheme.addEventListener('change', () => {

        if (selectedTheme === 'system') {
            applyTheme();
        }

    });

    // Connect the appearance selector.

    document.addEventListener('DOMContentLoaded', () => {

        const selector =
            document.getElementById('themeSelector');

        if (!selector) {
            return;
        }

        selector.value = selectedTheme;

        selector.addEventListener('change', () => {

            selectedTheme = selector.value;

            try {

                localStorage.setItem(
                    storageKey,
                    selectedTheme
                );

            } catch (err) {
                console.warn('Unable to save theme');
            }

            applyTheme();

        });

    });

    // Synchronize the theme between browser tabs.

    window.addEventListener('storage', event => {

        if (event.key === storageKey || event.key === null) {

            selectedTheme = validThemes.includes(event.newValue)
                ? event.newValue
                : 'system';

            applyTheme();

            const selector =
                document.getElementById('themeSelector');

            if (selector) {
                selector.value = selectedTheme;
            }
        }

    });

})();