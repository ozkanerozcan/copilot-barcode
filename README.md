# Barcode Tracking System V2

## Overview
This application tracks products through various stations using barcode scanning. It supports specific station logic (Creation, Assembly, Pass-through, Waiting, Matching) and user-station assignments.

## Key Features
- **Station Types**:
  - **Create**: Generate and print barcodes.
  - **Standard (A)**: Good/Reject logging with explanations.
  - **Pass (B)**: Simple pass-through timestamp logging.
  - **Wait (C)**: Enforces waiting time between stations.
  - **Match (D)**: Validates matching of main and sub-components.
- **Routing**: Define the order of stations.
- **User Management**: Assign operators to specific stations.
- **Role-Based Access**: Admin, Supervisor, Operator.

## Setup

1. **Database**:
   - Run `database/00_SCHEMA.sql` in your Supabase SQL Editor.
   - Run `database/01_SEEDS.sql` to populate initial data.

2. **Frontend**:
   - `npm install`
   - `npm run dev`

## Documentation
- [Architecture & Station Logic](documents/ARCHITECTURE.md)
- [Legacy Documentation](documents/legacy/)

## Usage
- Login as Admin to configure Stations and Routes.
- Create Users and assign them to Stations.
- Operators login and are directed to their assigned stations.
