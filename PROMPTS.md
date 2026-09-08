**# AI Prompts and Development Notes**



This file documents the AI-assisted development process used while building the Seat Booking System.



AI was used as a development assistant for requirement analysis, architecture discussion, implementation guidance, debugging, testing, and documentation.



The generated suggestions were reviewed and tested during development. When an approach did not satisfy the assignment requirements or produced an implementation issue, it was corrected rather than accepted blindly.



The purpose of this document is to make the AI-assisted development process transparent and to record the important engineering decisions made during the project.



\---



**## 1. Requirement Analysis**



\### Prompt



I need to build a seat booking system for an interview assignment.



The stack is Django or FastAPI for the backend, React for the frontend, and MySQL for the database.



The system has one event with 10 rows and 12 seats per row, giving 120 seats.



The required functionality includes:



\- GET /seats

\- POST /holds

\- DELETE /holds/{id}

\- POST /bookings

\- GET /bookings

\- Hold up to 4 seats

\- Holds expire after 5 minutes

\- Holds must be all-or-nothing

\- Users must be able to release active holds

\- Active holds can be converted into permanent bookings

\- Expired holds must actually be cleaned up

\- The frontend must update seat states without requiring a manual refresh

\- The system must prevent double-booking under concurrent requests

\- At least one automated concurrency test must verify that only one concurrent request can successfully claim the same seat



Analyze the requirements and identify the important backend, database, concurrency, frontend, and testing concerns before implementation.



\### Decision



Django + Django REST Framework + MySQL were selected for the implementation.



The most important requirement was treated as concurrency safety rather than simply creating CRUD endpoints.



\---



**## 2. Project Architecture**



**### Prompt**



Design a clean project structure for a Django REST Framework backend and React frontend for this seat booking system.



Separate API views from business logic where practical.



The backend should contain models, serializers, views, URLs, services, selectors, migrations, and tests.



The frontend should separate components, API services, hooks, and utilities.



Keep the structure simple enough for an interview project and avoid unnecessary enterprise-level complexity.



\### Decision



The project was organized into separate backend and frontend applications.



The backend business logic for holds and bookings was placed in a service layer so that concurrency-sensitive operations were not buried directly inside API views.



The frontend API communication was separated into `services/api.js`, while seat-related polling was handled through a custom hook.



\---



**## 3. Database Model Design**



**### Prompt**



Design the MySQL database models for a seat booking system with:



\- 120 permanent seats

\- Temporary holds

\- Seats belonging to holds

\- Permanent bookings

\- Seats belonging to bookings



The design must prevent duplicate seat positions, duplicate seat assignments within a hold, and duplicate seat assignments within a booking.



Explain the relationships and the purpose of each table.



\### Decision



The database was modeled using:



\- `Seat`

\- `Hold`

\- `HoldSeat`

\- `Booking`

\- `BookingSeat`



Permanent `Seat` rows were used so that the same seat record could be locked during concurrent operations.



Unique database constraints were added as an additional safety layer.



\---



**## 4. Seat Hold Rules**



**### Prompt**



Implement the business rules for creating a seat hold.



Requirements:



\- A request can contain 1 to 4 seats.

\- Duplicate seat IDs in the same request should not cause duplicate assignments.

\- All requested seats must exist.

\- If even one requested seat is unavailable, the entire request must fail.

\- No partial hold should be created.

\- A hold lasts exactly 5 minutes.

\- Existing expired holds should no longer block the requested seats.

\- The operation must be safe under concurrent requests.



Do not solve this using a simple check-then-insert approach. Explain the transaction and locking strategy.



\### Decision



Hold creation was implemented inside a database transaction.



The requested permanent `Seat` rows are locked using `select\_for\_update()` before availability is checked.



Expired holds are released before availability is evaluated.



Only after all requested seats are confirmed available is the hold and its seat assignments created.



This guarantees the all-or-nothing behavior required by the assignment.



\---



**## 5. Double-Booking and Concurrency**



**### Prompt**



The critical requirement is that two users must never be able to successfully claim the same seat at the same time.



Explain why this approach is unsafe:



1\. Check whether the seat is available.

2\. If available, create a booking.



Design a concurrency-safe solution using Django and MySQL.



The solution should work when two requests arrive at nearly the same time.



Explain transaction boundaries, row locking, deterministic lock ordering, and database constraints.



\### Decision



The system does not rely on a simple availability check followed by an insert.



Permanent seat rows are locked using `select\_for\_update()` inside `transaction.atomic()`.



Requested seats are locked in deterministic ID order to reduce the possibility of inconsistent lock acquisition.



Availability is checked only after the relevant seat rows are locked.



Database uniqueness constraints are also used as a final safety layer.



The important principle is:



The database transaction and locking strategy are the source of truth for concurrency-sensitive operations.



\---



**## 6. Hold Expiration**



**### Prompt**



A seat hold lasts five minutes.



Design an expiration strategy that ensures expired holds do not continue blocking seats.



The solution should be simple enough for this interview assignment and should not introduce unnecessary infrastructure such as Celery or an external scheduler unless required.



Explain the trade-offs between background cleanup and lazy expiration.



\### Decision



Lazy expiration was selected.



When a seat is requested, the backend checks for expired holds associated with that seat and releases them before determining availability.



This was selected because the assignment requires expired holds to be cleaned up correctly, but does not require a separate background worker.



The expiration logic is therefore part of the correctness path for seat availability.



\---



**## 7. Booking Confirmation**



**### Prompt**



Implement the booking confirmation flow.



A booking can only be created from an active hold.



When the booking is confirmed:



\- The hold must still be active.

\- The seats belonging to the hold must be locked.

\- A permanent booking must be created.

\- The held seats must become permanently booked.

\- The hold must no longer remain active.

\- A unique booking reference must be generated.

\- The operation must be transaction-safe.



Explain how the implementation prevents inconsistent state.



\### Decision



Booking confirmation is performed inside a database transaction.



The hold is locked first and its expiration is checked.



The associated seats are then locked before creating the booking.



The booking and its seat assignments are created within the same transaction.



The hold is marked released after successful booking creation.



\---



**## 8. Automated Concurrency Test**



**### Prompt**



Write an automated Django test that verifies the most important concurrency requirement.



Two concurrent requests must attempt to hold the exact same seat.



The test must verify:



\- Exactly one request succeeds.

\- Exactly one request fails because the seat is unavailable.

\- Only one hold exists afterward.

\- Only one hold-seat assignment exists afterward.



Use a real transactional test suitable for MySQL rather than relying on SQLite behavior.



\### Result



A concurrent test was implemented using Django `TransactionTestCase`, two threads, and a synchronization barrier.



The test was executed successfully:



`python manage.py test`



Result:



`Ran 1 test`



`OK`



This test is important because it validates the concurrency behavior rather than only testing normal sequential requests.



\---



**## 9. API Design**



**### Prompt**



Design REST API endpoints for the seat booking system.



Required endpoints:



GET /api/seats



POST /api/holds



DELETE /api/holds/{hold\_id}



POST /api/bookings



GET /api/bookings



Use appropriate HTTP status codes.



The API should clearly distinguish validation errors from seat conflicts and expired holds.



\### Decision



The API uses:



\- `200 OK` for successful retrievals

\- `201 Created` for successful hold and booking creation

\- `204 No Content` for successful hold release

\- `400 Bad Request` for invalid request data

\- `409 Conflict` for unavailable seats and expired/conflicting operations



The backend remains the source of truth for all booking decisions.



\---



**## 10. Frontend Seat State**



**### Prompt**



Design the React seat-selection flow for a 10 × 12 seat grid.



The UI must represent:



\- Available seats

\- Selected seats

\- Held seats

\- Booked seats



Users can select a maximum of four available seats.



The frontend must not assume that a seat remains available simply because it was available when the page was rendered.



Explain how stale UI situations should be handled.



\### Decision



The frontend disables seats that are not currently available.



Selection is limited to four seats.



When the user submits a hold request, the backend response determines whether the operation succeeded.



If another user has already taken a seat, the frontend displays the backend error and refreshes the seat state instead of assuming the local UI was correct.



\---



**## 11. Frontend Polling**



**### Prompt**



The assignment requires seat availability to update without manual page refresh.



Compare WebSockets, Server-Sent Events, and polling for this small interview project.



Choose the simplest reasonable approach and explain the trade-off.



\### Decision



Polling was selected.



The frontend periodically requests the current seat state from the backend.



Polling was chosen because:



\- The project has only 120 seats.

\- The assignment explicitly allows polling.

\- It is much simpler than introducing WebSocket infrastructure.

\- The backend remains the source of truth.

\- A short polling interval provides acceptable freshness for this assignment.



The polling interval was set to 5 seconds.



\---



**## 12. Five-Minute Frontend Countdown**



**### Prompt**



Implement a React countdown for an active seat hold.



The countdown must use the backend-provided expiration timestamp rather than assuming five minutes from the time the frontend receives the response.



The timer should stop when the hold expires and notify the parent component so the UI can refresh the seat state.



\### Decision



The frontend uses the `expires\_at` timestamp returned by the backend.



The remaining time is calculated from the expiration timestamp and the current time.



This prevents frontend timing from becoming the source of truth.



The backend remains authoritative about whether a hold is actually active.



\---



**## 13. Stale UI Race Condition**



**### Prompt**



Consider this scenario:



User A sees Seat 15 as available.



Before User A clicks the seat, User B successfully holds Seat 15.



User A then clicks Seat 15 using an older UI state.



Design the frontend and backend behavior so that the system handles this correctly.



Do not rely on the frontend being perfectly synchronized.



\### Decision



The backend is always authoritative.



The frontend may display stale information temporarily, but the hold request is validated again by the backend under the database transaction and locking strategy.



If the backend returns a conflict, the frontend shows a clear error and refreshes the seat list.



This prevents stale frontend state from causing incorrect bookings.



\---



**## 14. Debugging and Corrections**



**### Prompt**



Review the implementation against the assignment requirements rather than assuming the current implementation is correct.



Look specifically for:



\- Race conditions

\- Partial holds

\- Incorrect expiration behavior

\- Invalid hold confirmation

\- Duplicate seat assignments

\- Incorrect HTTP status codes

\- Missing automated concurrency testing

\- Frontend stale-state problems

\- Unnecessary complexity



Identify any weaknesses and propose targeted corrections without changing unrelated functionality.



\### Development Note



AI suggestions were not treated as automatically correct.



Implementation behavior was checked through Django tests and manual API verification.



Where an implementation did not match the assignment behavior, it was adjusted and tested again.



\---



**## 15. Final Review Prompt**



**### Prompt**



Perform a final engineering review of this seat booking system as if you were the interviewer.



Review:



\- Assignment compliance

\- Database design

\- API design

\- Transaction boundaries

\- Concurrency protection

\- Hold expiration

\- Automated tests

\- Frontend behavior

\- Error handling

\- Project structure

\- Documentation



Prioritize correctness and explainability over adding unnecessary features.



Identify anything that could cause an interviewer to question the implementation.



\### Review Principle



The final implementation should remain intentionally small and focused on the assignment.



Features outside the assignment scope, such as authentication, payments, email notifications, multiple events, and administrative systems, were not added because they do not improve the core solution for this task.



\---



**## 16. Important Engineering Decisions**



The main engineering decisions made during development were:



1\. Django + Django REST Framework were used for the backend.

2\. MySQL was used as the production-style relational database.

3\. Permanent seat rows were used as lockable database resources.

4\. `select\_for\_update()` was used for concurrency-sensitive operations.

5\. Database transactions were used around hold and booking operations.

6\. Unique constraints were added as database-level safety checks.

7\. Holds expire after five minutes.

8\. Expired holds are cleaned up lazily during relevant seat operations.

9\. Holds are all-or-nothing.

10\. A maximum of four seats can be held in one request.

11\. Polling was chosen instead of WebSockets for frontend updates.

12\. The backend is the source of truth for seat availability.

13\. A real concurrent test was added to verify double-booking protection.

14\. The project intentionally avoids unnecessary out-of-scope features.



\---



**## 17. Validation Performed**



The backend was validated using automated tests and manual API checks.



The automated test suite verifies the critical concurrent hold scenario.



The following commands were used during development:



python manage.py test



The frontend was also checked using the project's lint and build commands:



npm run lint



npm run build



The purpose of these checks was to verify both behavioral correctness and that the frontend could successfully compile for production.



\---



**## 18. AI Usage Philosophy**



AI was used to accelerate development and assist with reasoning, but the project was not treated as a copy-and-paste exercise.



The most important implementation decisions were reviewed against the assignment requirements.



In particular, concurrency protection was treated as a database correctness problem rather than relying only on frontend checks or application-level assumptions.



The final implementation was tested after changes, and the project documentation records the major prompts, decisions, and validation steps used during development.

