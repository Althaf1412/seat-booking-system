from django.utils import timezone
from rest_framework import serializers

from .models import Booking, BookingSeat, Hold, HoldSeat, Seat


class SeatSerializer(serializers.ModelSerializer):
    status = serializers.SerializerMethodField()

    class Meta:
        model = Seat
        fields = ["id", "row", "number", "status"]

    def get_status(self, obj):
        now = timezone.now()

        if obj.booking_seats.filter().exists():
            return "booked"

        if obj.hold_seats.filter(
            hold__released_at__isnull=True,
            hold__expires_at__gt=now,
        ).exists():
            return "held"

        return "available"


class HoldSeatSerializer(serializers.ModelSerializer):
    seat_id = serializers.IntegerField(source="seat.id", read_only=True)
    row = serializers.IntegerField(source="seat.row", read_only=True)
    number = serializers.IntegerField(source="seat.number", read_only=True)

    class Meta:
        model = HoldSeat
        fields = ["seat_id", "row", "number"]


class HoldSerializer(serializers.ModelSerializer):
    seats = HoldSeatSerializer(
        source="hold_seats",
        many=True,
        read_only=True,
    )
    expires_at = serializers.DateTimeField(read_only=True)

    class Meta:
        model = Hold
        fields = ["id", "expires_at", "seats"]


class BookingSeatSerializer(serializers.ModelSerializer):
    seat_id = serializers.IntegerField(source="seat.id", read_only=True)
    row = serializers.IntegerField(source="seat.row", read_only=True)
    number = serializers.IntegerField(source="seat.number", read_only=True)

    class Meta:
        model = BookingSeat
        fields = ["seat_id", "row", "number"]


class BookingSerializer(serializers.ModelSerializer):
    seats = BookingSeatSerializer(
        source="booking_seats",
        many=True,
        read_only=True,
    )

    class Meta:
        model = Booking
        fields = ["reference", "created_at", "seats"]