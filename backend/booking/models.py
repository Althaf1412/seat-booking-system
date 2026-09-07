import uuid
from django.db import models
from django.utils import timezone


class Seat(models.Model):
    row = models.PositiveIntegerField()
    number = models.PositiveIntegerField()

    class Meta:
        ordering = ["row", "number"]
        constraints = [
            models.UniqueConstraint(
                fields=["row", "number"],
                name="unique_seat_position",
            ),
        ]

    def __str__(self):
        return f"Row {self.row}, Seat {self.number}"


class Hold(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    released_at = models.DateTimeField(null=True, blank=True)

    @property
    def is_active(self):
        return (
            self.released_at is None
            and self.expires_at > timezone.now()
        )

    def __str__(self):
        return str(self.id)


class HoldSeat(models.Model):
    hold = models.ForeignKey(
        Hold,
        on_delete=models.CASCADE,
        related_name="hold_seats",
    )
    seat = models.ForeignKey(
    Seat,
    on_delete=models.CASCADE,
    related_name="hold_seats",
)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["hold", "seat"],
                name="unique_hold_seat",
            ),
        ]

    def __str__(self):
        return f"{self.hold_id} - {self.seat_id}"


class Booking(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    reference = models.CharField(max_length=20, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.reference


class BookingSeat(models.Model):
    booking = models.ForeignKey(
        Booking,
        on_delete=models.CASCADE,
        related_name="booking_seats",
    )
    seat = models.ForeignKey(
    Seat,
    on_delete=models.CASCADE,
    related_name="booking_seats",
)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["booking", "seat"],
                name="unique_booking_seat",
            ),
        ]

    def __str__(self):
        return f"{self.booking.reference} - {self.seat_id}"