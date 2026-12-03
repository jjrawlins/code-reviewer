# file-watching Specification

## Purpose
TBD - created by archiving change watch-open-files-for-changes. Update Purpose after archive.
## Requirements
### Requirement: Open files are watched for changes
The system SHALL watch the file behind every open window and SHALL notify the browser when that file's content changes, including changes made by replacing the file (write-and-rename saves). The system SHALL use a single watcher per distinct path regardless of how many windows show it, SHALL release a watcher when no window needs it, and SHALL refuse to watch paths outside the served root.

#### Scenario: Edit on disk updates the window
- **WHEN** a file shown in a window is modified on disk
- **THEN** the window displays the new content without user action

#### Scenario: Atomic save is detected
- **WHEN** an editor saves the file by writing a temporary file and renaming it over the original
- **THEN** the window still updates, and later edits continue to be detected

#### Scenario: Multiple windows of one file
- **WHEN** two windows show the same file and it changes
- **THEN** both windows update, and only one watcher exists for that path

#### Scenario: Watchers are released
- **WHEN** the last window for a path is closed, or the browser disconnects
- **THEN** the watcher for that path is closed

#### Scenario: Path outside root
- **WHEN** a client subscribes to a path that resolves outside the served root
- **THEN** the server rejects it and creates no watcher

### Requirement: Reload preserves the window state
When a window's file changes, the window SHALL reload its content with syntax highlighting and clickable symbols, and SHALL keep its position, size, stacking order, and scroll position. If the new content is identical to what is displayed, the window SHALL NOT be re-rendered. When reloads overlap, the newest content SHALL win.

#### Scenario: Scroll position kept
- **WHEN** a window scrolled to line 200 reloads after its file changes
- **THEN** it remains at the same scroll offset

#### Scenario: Unchanged content
- **WHEN** a change event arrives but the file content is identical
- **THEN** the window is not re-rendered and the user's text selection is unaffected

#### Scenario: Symbols remain clickable
- **WHEN** a window has reloaded
- **THEN** clicking a symbol in it opens its definition as before

### Requirement: Connection lines survive reloads when still valid
After a window reloads, each connection line attached to it SHALL be re-anchored if its source symbol and destination offset still exist in the new content, and SHALL be removed otherwise. The saved workspace SHALL be updated to match.

#### Scenario: Line still valid
- **WHEN** a file changes in a way that leaves a linked symbol at the same offset
- **THEN** the connection line remains attached to the symbol and declaration

#### Scenario: Line no longer valid
- **WHEN** a file changes so that a linked symbol no longer exists at its recorded offset
- **THEN** the connection line is removed and is not restored on the next load

### Requirement: Deleted or unreadable files keep their window
When a watched file is deleted, becomes unreadable, too large, or binary, its window SHALL remain open at its current geometry and show an explanatory message instead of content. If the file becomes readable again, the window SHALL show its content without being reopened.

#### Scenario: File deleted
- **WHEN** a file shown in a window is deleted
- **THEN** the window stays open and shows a message that the file cannot be loaded

#### Scenario: File reappears
- **WHEN** a deleted file is re-created
- **THEN** the window shows the new content

### Requirement: Watching recovers from connection loss
The browser SHALL re-register its open paths and reload all open windows once whenever its connection to the server's change stream is (re)established.

#### Scenario: Reconnect
- **WHEN** the change stream drops and reconnects
- **THEN** all open windows are refreshed and watching resumes for their paths

### Requirement: Symbol analysis failures are visible
When a window's file loads but its symbol analysis fails (for example the parser errors), the window SHALL show a warning banner overlaid on the window itself explaining that symbols and connection lines are unavailable. The banner SHALL clear when a later reload analyses the file successfully. Files in languages without symbol support SHALL NOT show the banner.

#### Scenario: Analysis fails
- **WHEN** the server cannot analyse a file that has loaded
- **THEN** the window shows a "Symbols unavailable" banner and no symbols are clickable

#### Scenario: Analysis recovers
- **WHEN** the file is reloaded and analysis succeeds
- **THEN** the banner disappears and symbols are clickable

#### Scenario: Unsupported language
- **WHEN** a file has no symbol support
- **THEN** no banner is shown

