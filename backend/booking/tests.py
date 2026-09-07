import threading

from django.test import TransactionTestCase

from booking.models import BookingSeat, Hold, HoldSeat, Seat
from booking.services import (
    HoldExpiredError,
    SeatUnavailableError,
    confirm_booking,
    create_hold,
    release_hold,
)


class BookingServiceTests(TransactionTestCase):
    reset_sequences = True

    def setUp(self):
        self.seats = [
            Seat.objects.create(row=1, number=number)
            for number in range(1, 5)
        ]

    def test_create_hold_allows_up_to_four_seats(self):
        seat_ids = [seat.id for seat in self.seats]

        hold = create_hold(seat_ids)

        self.assertEqual(
            HoldSeat.objects.filter(hold=hold).count(),
            4,
        )

    def test_create_hold_is_all_or_nothing(self):
        first_hold = create_hold([self.seats[0].id])

        with self.assertRaises(SeatUnavailableError):
            create_hold([
                self.seats[0].id,
                self.seats[1].id,
            ])

        self.assertEqual(
            HoldSeat.objects.filter(
                seat_id=self.seats[1].id,
            ).count(),
            0,
        )

        self.assertEqual(
            HoldSeat.objects.filter(
                hold=first_hold,
            ).count(),
            1,
        )

    def test_release_hold(self):
        hold = create_hold([self.seats[0].id])

        release_hold(hold.id)

        hold.refresh_from_db()

        self.assertIsNotNone(hold.released_at)

    def test_confirm_booking_books_held_seats(self):
        hold = create_hold([
            self.seats[0].id,
            self.seats[1].id,
        ])

        booking = confirm_booking(hold.id)

        self.assertEqual(
            BookingSeat.objects.filter(
                booking=booking,
            ).count(),
            2,
        )

        hold.refresh_from_db()

        self.assertIsNotNone(hold.released_at)

    def test_concurrent_holds_for_same_seat_only_one_succeeds(self):
        seat_id = self.seats[0].id

        barrier = threading.Barrier(2)
        results = []
        errors = []

        def attempt_hold():
            try:
                barrier.wait()

                hold = create_hold([seat_id])
                results.append(hold.id)

            except SeatUnavailableError:
                errors.append("unavailable")

            except Exception as exc:
                errors.append(type(exc).__name__)

        thread_one = threading.Thread(target=attempt_hold)
        thread_two = threading.Thread(target=attempt_hold)

        thread_one.start()
        thread_two.start()

        thread_one.join()
        thread_two.join()

        self.assertEqual(
            len(results),
            1,
            f"Expected exactly one successful hold, got: {results}",
        )

        self.assertEqual(
            len(errors),
            1,
            f"Expected exactly one failed hold, got: {errors}",
        )

        self.assertEqual(
            HoldSeat.objects.filter(
                seat_id=seat_id,
            ).count(),
            1,
        )