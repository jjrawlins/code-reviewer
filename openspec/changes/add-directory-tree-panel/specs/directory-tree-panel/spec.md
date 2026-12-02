## ADDED Requirements

### Requirement: Floating left panel
The page SHALL display a panel fixed to the left edge of the viewport, spanning the full viewport height, that remains in place regardless of canvas content.

#### Scenario: Panel placement
- **WHEN** the page loads
- **THEN** the panel is flush with the left edge and spans from the top to the bottom of the viewport

#### Scenario: Long tree
- **WHEN** the tree is taller than the viewport
- **THEN** the panel content scrolls within the panel while the panel itself stays fixed

### Requirement: Canvas area
The remainder of the page not occupied by the panel SHALL be a canvas area filling the rest of the width and the full height; it SHALL be empty for now.

#### Scenario: Canvas fills remaining space
- **WHEN** the page loads
- **THEN** the canvas occupies all space to the right of the panel

### Requirement: Directory tree display
The panel SHALL show the root directory's contents as a tree, with directories listed before files. Directories SHALL be expandable and collapsible, and their children SHALL be loaded on first expand.

#### Scenario: Initial render
- **WHEN** the page loads
- **THEN** the root's immediate children are shown, collapsed directories first

#### Scenario: Expand directory
- **WHEN** the user clicks a collapsed directory
- **THEN** its children are fetched and shown nested beneath it

#### Scenario: Collapse directory
- **WHEN** the user clicks an expanded directory
- **THEN** its children are hidden

#### Scenario: Load failure
- **WHEN** fetching a directory's children fails
- **THEN** an error indicator is shown for that directory and the rest of the tree remains usable
