from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

from django.db import connections
from django.test import TransactionTestCase

from .models import Hold, HoldSeat, Seat
from .services import SeatUnavailableError, create_hold


class HoldConcurrencyTests(TransactionTestCase):
    reset_sequences = True

    def setUp(self):
        self.seat = Seat.objects.create(row=1, number=1)

    def test_only_one_concurrent_hold_can_claim_same_seat(self):
        barrier = Barrier(2)

        def attempt_hold():
            connections.close_all()

            try:
                barrier.wait()

                hold = create_hold([self.seat.id])
                return ("success", str(hold.id))

            except SeatUnavailableError:
                return ("unavailable", None)

            finally:
                connections.close_all()

        with ThreadPoolExecutor(max_workers=2) as executor:
            futures = [
                executor.submit(attempt_hold),
                executor.submit(attempt_hold),
            ]

            results = [future.result() for future in futures]

        statuses = sorted(result[0] for result in results)

        self.assertEqual(
            statuses,
            ["success", "unavailable"],
        )

        self.assertEqual(Hold.objects.count(), 1)
        self.assertEqual(HoldSeat.objects.count(), 1)