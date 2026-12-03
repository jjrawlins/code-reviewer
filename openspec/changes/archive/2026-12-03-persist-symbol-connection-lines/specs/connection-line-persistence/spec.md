## ADDED Requirements

### Requirement: Save connection links
The client SHALL save every connection link between a clicked symbol and its declaration in the workspace as a logical record (source window id, source symbol offset, destination window id, declaration offset), and SHALL NOT store pixel coordinates. Each saved window SHALL include an `id` that link records reference. Links SHALL be saved with the same debounced save as window layout.

#### Scenario: Click a symbol
- **WHEN** the user clicks a symbol and a definition window opens with a connection line
- **THEN** the next workspace save contains a link record referencing the source and destination window ids and both offsets

#### Scenario: Close a linked window
- **WHEN** the user closes a window that is the source or destination of a link
- **THEN** the saved workspace no longer contains that link

### Requirement: Restore connection links
On page load, after all saved windows have been restored, the client SHALL redraw each saved link by re-measuring its anchors in the restored windows. Restored lines SHALL NOT play the draw-in animation.

#### Scenario: Reload with links
- **WHEN** the page is reloaded with a saved symbol link between two restored windows
- **THEN** the same connection line is shown between the symbol and its declaration, with no animation

#### Scenario: Lines follow the restored layout
- **WHEN** a restored window is dragged or scrolled
- **THEN** its restored lines update exactly like freshly created ones

### Requirement: Unrestorable links are dropped
A saved link SHALL be skipped, without error shown to the user, when either window was not restored, no symbol exists at the saved source offset, or the declaration offset lies outside the destination file. Skipped links SHALL be absent from the next save.

#### Scenario: Missing window
- **WHEN** a link's destination file no longer exists
- **THEN** the link is not drawn and is removed from the workspace on the next save

#### Scenario: File changed on disk
- **WHEN** no symbol exists at a link's saved source offset
- **THEN** the link is not drawn

### Requirement: Backward-compatible workspace format
The server SHALL accept workspace documents with or without window `id` and `links`, and SHALL reject malformed link records with a 400 error. Workspace `version` SHALL remain 1.

#### Scenario: Old workspace file
- **WHEN** the workspace file has no `links` and no window ids
- **THEN** it loads normally and windows are restored without lines

#### Scenario: Malformed link
- **WHEN** a PUT body contains a link with a non-numeric offset
- **THEN** the server responds 400 and does not write the file
