#### \# **Seat Booking System**



A full-stack seat booking system built for the interview assignment using Django REST Framework, React, and MySQL.



**## Tech Stack**



\- Backend: Python, Django, Django REST Framework

\- Frontend: React, Vite

\- Database: MySQL

\- API: REST

\- Frontend updates: Polling





**## Features**



\- 10 rows × 12 seats = 120 seats

\- Available, Held, and Booked seat states

\- Hold up to 4 seats

\- 5-minute hold expiration

\- All-or-nothing seat holding

\- Release active holds

\- Confirm holds into permanent bookings

\- Unique booking references

\- Concurrent booking protection

\- 5-minute frontend countdown

\- Automatic seat-state updates through polling

\- Backend handles stale UI conflicts





**## Project Structure**





seat-booking/

├── backend/

│   ├── config/

│   ├── booking/

│   ├── tests/

│   ├── manage.py

│   └── requirements.txt

├── frontend/

│   ├── src/

│   ├── public/

│   └── package.json

├── README.md

├── PROMPTS.md

├── .env.example

└── .gitignore





**## Backend Setup**



From the `backend` directory:



```cmd

python -m venv venv

venv\\Scripts\\activate

pip install -r requirements.txt



Run migrations:



```cmd

python manage.py migrate





**## API Endpoints**



\### Get Seats



GET `/api/seats`



\### Create Hold



POST `/api/holds`



Example:



```json

{

&#x20; "seat\_ids": \[1, 2, 3]

}







**## Concurrency and Double-Booking Prevention**



The backend does not rely on a simple "check if available, then book" approach.



Seat rows are locked inside database transactions using `select\_for\_update()` while creating holds and confirming bookings.



This ensures that concurrent requests attempting to claim the same seat are handled safely by the database.



Database uniqueness constraints provide an additional safety layer.



An automated concurrency test sends two concurrent requests for the same seat and verifies that exactly one succeeds.



\## Hold Expiration



Expired holds are handled lazily.



When a seat is requested, the backend checks for expired holds associated with that seat and releases them before determining availability.



This keeps seat availability correct without requiring a separate background worker.







**## Frontend**



The frontend is built using React and Vite.



\### Frontend Setup



From the project root, move into the frontend directory:



cd frontend



Install the frontend dependencies:



npm install



Start the frontend development server:



npm run dev



The frontend will be available at:



http://localhost:5173



The frontend communicates with the Django REST API running at:



http://127.0.0.1:8000



**### Frontend Features**



\- Displays all 120 seats in a 10 × 12 seat grid.

\- Shows Available, Held, and Booked seat states.

\- Allows selection of up to 4 available seats.

\- Creates a 5-minute hold for selected seats.

\- Displays a countdown for the active hold.

\- Allows an active hold to be released.

\- Allows an active hold to be confirmed as a permanent booking.

\- Automatically refreshes seat availability using polling.

\- Handles stale UI situations where another user takes a seat before the current user submits the request.

\- Uses the backend as the source of truth for seat availability.

\- Displays the booking reference after successful booking.



**### Frontend Structure**



frontend/

├── src/

│   ├── components/

│   │   ├── SeatGrid.jsx

│   │   ├── Seat.jsx

│   │   ├── HoldTimer.jsx

│   │   └── BookingSummary.jsx

│   ├── hooks/

│   │   └── useSeats.js

│   ├── services/

│   │   └── api.js

│   ├── utils/

│   │   └── seatUtils.js

│   ├── App.jsx

│   └── main.jsx

├── public/

├── package.json

├── vite.config.js

└── index.html



**### Frontend Validation**



To check the frontend for lint errors:



npm run lint



To create a production build:



npm run build



A successful production build confirms that the React application can be compiled successfully for deployment.

