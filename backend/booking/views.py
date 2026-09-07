from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Booking, Hold, Seat
from .serializers import BookingSerializer, HoldSerializer, SeatSerializer
from .services import (
    BookingError,
    HoldExpiredError,
    InvalidSeatCountError,
    SeatUnavailableError,
    confirm_booking,
    create_hold,
    release_hold,
)


class SeatListView(APIView):
    def get(self, request):
        seats = Seat.objects.all()
        serializer = SeatSerializer(seats, many=True)
        return Response(serializer.data)


class HoldCreateView(APIView):
    def post(self, request):
        seat_ids = request.data.get("seat_ids")

        if not isinstance(seat_ids, list):
            return Response(
                {"error": "seat_ids must be an array."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            hold = create_hold(seat_ids)
        except InvalidSeatCountError as exc:
            return Response(
                {"error": str(exc)},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except SeatUnavailableError as exc:
            return Response(
                {"error": str(exc)},
                status=status.HTTP_409_CONFLICT,
            )
        except BookingError as exc:
            return Response(
                {"error": str(exc)},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = HoldSerializer(hold)

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED,
        )


class HoldDeleteView(APIView):
    def delete(self, request, hold_id):
        hold = get_object_or_404(Hold, id=hold_id)

        try:
            release_hold(hold.id)
        except HoldExpiredError as exc:
            return Response(
                {"error": str(exc)},
                status=status.HTTP_409_CONFLICT,
            )

        return Response(status=status.HTTP_204_NO_CONTENT)


class BookingCreateView(APIView):
    def post(self, request):
        hold_id = request.data.get("hold_id")

        if not hold_id:
            return Response(
                {"error": "hold_id is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            booking = confirm_booking(hold_id)
        except HoldExpiredError as exc:
            return Response(
                {"error": str(exc)},
                status=status.HTTP_409_CONFLICT,
            )
        except SeatUnavailableError as exc:
            return Response(
                {"error": str(exc)},
                status=status.HTTP_409_CONFLICT,
            )
        except BookingError as exc:
            return Response(
                {"error": str(exc)},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = BookingSerializer(booking)

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED,
        )


class BookingListView(APIView):
    def get(self, request):
        bookings = (
            Booking.objects
            .prefetch_related("booking_seats__seat")
            .order_by("-created_at")
        )

        serializer = BookingSerializer(bookings, many=True)

        return Response(serializer.data)