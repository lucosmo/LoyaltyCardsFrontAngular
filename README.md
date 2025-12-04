# Loyalty Cards App

This is the frontend application for the Loyalty Cards management system, built using Angular.

## Getting Started

### Installation

First, install the dependencies using npm:

```bash
npm install
```

### Development Server
To start a local development server, run:

```bash
ng serve
```
Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Features
- User Authentication: Secure login and registration flows.
- Card Management: Full CRUD functionality for loyalty cards.
- Account Settings: Users can view and update their profile information.
- Admin Dashboard: Dedicated area for administrative user management.
- Responsive Design: The interface is optimised for mobile, tablet, and desktop viewports.

## Building

To build the project run:

```bash
ng build
```

The build artifacts will be stored in the ```dist/``` directory. The production build is fully optimised for performance.

## Running unit tests

Unit tests are performed using [Vitest](https://vitest.dev/). To run the test suite, use the following command:

```bash
ng test
```

The configuration is handled via ```vitest-base.config.ts``` to ensure a standardised testing environment.

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Tech Stack
- Framework: Angular 21
- Styling: SCSS (Responsive design)
- State Management: Service-based auth state
- Testing: Vitest