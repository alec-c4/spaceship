// Imported right after the engine stylesheet, so an existing site/theme.css comes later in the
// cascade. A missing file matches nothing and leaves the default design unchanged.
import.meta.glob('/site/theme.css', { eager: true });
