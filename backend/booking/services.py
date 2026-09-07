import uuid
from datetime import timedelta

from django.db import IntegrityError, transaction
from django.utils import timezone

from .models import Booking, BookingSeat, Hold, HoldSeat, Seat


HOLD_DURATION_MINUTES = 5
MAX_SEATS_PER_HOLD = 4


class BookingError(Exception):
    """Base exception for booking-related business errors."""


class SeatUnavailableError(BookingError):
    """Raised when one or more requested seats cannot be held."""


class HoldExpiredError(BookingError):
    """Raised when a hold has expired or is no longer active."""


class InvalidSeatCountError(BookingError):
    """Raised when the requested seat count is outside the allowed range."""


def _lock_seats(seat_ids):
    """
    Lock requested Seat rows in a deterministic order.

    This is the key concurrency mechanism:
    two transactions trying to modify the same seat cannot
    both proceed at the same time.
    """
    return list(
        Seat.objects
        .select_for_update()
        .filter(id__in=seat_ids)
        .order_by("id")
    )


def _release_expired_holds_for_seats(seats):
    """
    Lazily release expired holds for the requested seats.

    We do this while holding the Seat rows, so another transaction
    cannot change the same seats concurrently.
    """
    now = timezone.now()

    expired_holds = (
        Hold.objects
        .filter(
            hold_seats__seat__in=seats,
            released_at__isnull=True,
            expires_at__lte=now,
        )
        .distinct()
    )

    for hold in expired_holds:
        hold.released_at = now
        hold.save(update_fields=["released_at"])


def create_hold(seat_ids):
    """
    Create an all-or-nothing hold for 1-4 seats.

    Returns the created Hold object.
    """
    seat_ids = list(dict.fromkeys(seat_ids))

    if not 1 <= len(seat_ids) <= MAX_SEATS_PER_HOLD:
        raise InvalidSeatCountError(
            f"You can hold between 1 and {MAX_SEATS_PER_HOLD} seats."
        )

    with transaction.atomic():
        seats = _lock_seats(seat_ids)

        if len(seats) != len(seat_ids):
            raise SeatUnavailableError("One or more requested seats do not exist.")

        _release_expired_holds_for_seats(seats)

        now = timezone.now()

        booked_seat_ids = set(
            BookingSeat.objects
            .filter(seat_id__in=seat_ids)
            .values_list("seat_id", flat=True)
        )

        active_hold_seat_ids = set(
            HoldSeat.objects
            .filter(
                seat_id__in=seat_ids,
                hold__released_at__isnull=True,
                hold__expires_at__gt=now,
            )
            .values_list("seat_id", flat=True)
        )

        unavailable_seats = booked_seat_ids | active_hold_seat_ids

        if unavailable_seats:
            raise SeatUnavailableError(
                "One or more requested seats are no longer available."
            )

        hold = Hold.objects.create(
            expires_at=now + timedelta(minutes=HOLD_DURATION_MINUTES)
        )

        HoldSeat.objects.bulk_create(
            [
                HoldSeat(hold=hold, seat=seat)
                for seat in seats
            ]
        )

        return hold


def release_hold(hold_id):
    """
    Release an active hold.
    """
    with transaction.atomic():
        hold = Hold.objects.select_for_update().filter(id=hold_id).first()

        if hold is None:
            raise HoldExpiredError("Hold not found.")

        now = timezone.now()

        if hold.released_at is not None or hold.expires_at <= now:
            if hold.released_at is None:
                hold.released_at = now
                hold.save(update_fields=["released_at"])

            raise HoldExpiredError("Hold has expired or is already released.")

        hold.released_at = now
        hold.save(update_fields=["released_at"])

        return hold


def confirm_booking(hold_id):
    """
    Confirm an active hold and convert its seats into a permanent booking.
    """
    with transaction.atomic():
        hold = (
            Hold.objects
            .select_for_update()
            .prefetch_related("hold_seats")
            .filter(id=hold_id)
            .first()
        )

        if hold is None:
            raise HoldExpiredError("Hold not found.")

        now = timezone.now()

        if hold.released_at is not None or hold.expires_at <= now:
            if hold.released_at is None:
                hold.released_at = now
                hold.save(update_fields=["released_at"])

            raise HoldExpiredError("Hold has expired.")

        seat_ids = list(
            hold.hold_seats.values_list("seat_id", flat=True)
        )

        seats = _lock_seats(seat_ids)

        if len(seats) != len(seat_ids):
            raise SeatUnavailableError("One or more held seats no longer exist.")

        booking = Booking.objects.create(
            reference=f"BK-{uuid.uuid4().hex[:10].upper()}"
        )

        try:
            BookingSeat.objects.bulk_create(
                [
                    BookingSeat(booking=booking, seat=seat)
                    for seat in seats
                ]
            )
        except IntegrityError as exc:
            raise SeatUnavailableError(
                "One or more seats have already been booked."
            ) from exc

        hold.released_at = now
        hold.save(update_fields=["released_at"])

        return booking