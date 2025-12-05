# System Architecture & Station Logic

## Database Schema

### Stations
Stores station definitions and configuration.
- `type`: ENUM ('CREATE', 'STANDARD', 'PASS', 'WAIT', 'MATCH')
- `config`: JSONB field for type-specific settings (e.g., `waiting_time_minutes`, `template`).

### Records
Stores the production history.
- `serial_number`: The product identifier.
- `station_id`: Where the scan occurred.
- `status`: Result of the operation (GOOD, REJECT, PASS, MATCH_OK).
- `data`: JSONB for extra details (reject reason, sub-barcodes).

### Routes
Defines the flow of products.
- `route_steps`: Links stations in a specific order.

## Station Types

### 1. Station Create (Type: CREATE)
- **Purpose**: Generate new serial numbers and print labels.
- **Logic**:
  - Accepts a manual serial number.
  - Generates 4 sub-barcodes (e.g., `SN-1`, `SN-2`, `SN-3`, `SN-4`).
  - Allows customizing the print template (Width, Height, Text).

### 2. Station A (Type: STANDARD)
- **Purpose**: Assembly or Quality Check.
- **Logic**:
  - Scan serial.
  - Load previous status if exists.
  - Operator selects GOOD or REJECT.
  - If REJECT, explanation is required.

### 3. Station B (Type: PASS)
- **Purpose**: Tracking point.
- **Logic**:
  - Scan serial.
  - Automatically logs timestamp and PASS status.

### 4. Station C (Type: WAIT)
- **Purpose**: Curing or Cooling.
- **Logic**:
  - Checks the timestamp of the *previous* station scan.
  - If `(Now - PreviousTime) < WaitingTime`, shows error.
  - Configurable `waiting_time_minutes`.

### 5. Station D (Type: MATCH)
- **Purpose**: Final Verification.
- **Logic**:
  - Scan Main Barcode.
  - Scan 4 Sub-barcodes.
  - Validates that sub-barcodes match the Main Barcode pattern.
  - Logs MATCH_OK only when all parts are scanned.

## User Assignments
- Users are assigned to specific stations via `user_stations` table.
- Operators only see their assigned stations.
- Admins/Supervisors see all stations.
