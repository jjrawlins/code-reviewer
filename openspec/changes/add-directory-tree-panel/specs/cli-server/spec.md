## ADDED Requirements

### Requirement: Installable CLI
The package SHALL expose an executable command via the `bin` field of `package.json` so it can be run with `npx` and installed globally with `npm i -g`.

#### Scenario: Run via npx
- **WHEN** a user runs the package with `npx`
- **THEN** the local server starts and the URL is printed to the terminal

#### Scenario: Run after global install
- **WHEN** a user installs the package with `npm i -g` and runs the command
- **THEN** the local server starts and the URL is printed to the terminal

### Requirement: Root directory selection
The CLI SHALL serve files from a root directory, defaulting to the current working directory, and SHALL accept an optional directory argument to override it.

#### Scenario: Default root
- **WHEN** the command is run with no directory argument
- **THEN** the root is the current working directory

#### Scenario: Explicit root
- **WHEN** the command is run with a directory argument that exists
- **THEN** that directory is the root

#### Scenario: Invalid root
- **WHEN** the directory argument does not exist or is not a directory
- **THEN** the CLI prints an error and exits with a non-zero status

### Requirement: Local-only server
The server SHALL listen only on the loopback interface, use port 3000 by default, and accept a `--port` option. If no port was specified and the default is in use, the server SHALL try subsequent ports.

#### Scenario: Loopback binding
- **WHEN** the server starts
- **THEN** it is reachable at `127.0.0.1` and not on other network interfaces

#### Scenario: Port in use without explicit port
- **WHEN** port 3000 is in use and `--port` was not given
- **THEN** the server starts on the next available port and prints its URL

#### Scenario: Explicit port in use
- **WHEN** `--port` is given and that port is in use
- **THEN** the CLI prints an error and exits with a non-zero status

### Requirement: Browser launch
The CLI SHALL attempt to open the served URL in the default browser unless `--no-open` is given.

#### Scenario: Suppress opening
- **WHEN** the command is run with `--no-open`
- **THEN** no browser is launched

### Requirement: Directory listing API
The server SHALL provide `GET /api/tree?path=<relative path>` returning the immediate children of the directory as JSON entries with `name`, `path` (relative to root), and `type` (`file` or `directory`), sorted with directories first and then alphabetically, case-insensitive. An omitted path SHALL mean the root.

#### Scenario: List root
- **WHEN** a client requests `/api/tree` with no path
- **THEN** the response lists the root's immediate children, directories first

#### Scenario: List subdirectory
- **WHEN** a client requests `/api/tree?path=src`
- **THEN** the response lists the children of `src` with paths relative to the root

### Requirement: Root-confined file access
The server SHALL refuse any request that resolves, including through symlinks, to a location outside the root directory, and SHALL reject requests whose `Host` header is not a loopback host.

#### Scenario: Path traversal
- **WHEN** a client requests `/api/tree?path=../..`
- **THEN** the server responds with an error status and no listing

#### Scenario: Symlink escape
- **WHEN** a client requests a path that is a symlink pointing outside the root
- **THEN** the server responds with an error status and no listing

#### Scenario: Foreign host header
- **WHEN** a request arrives with a non-loopback `Host` header
- **THEN** the server rejects it
