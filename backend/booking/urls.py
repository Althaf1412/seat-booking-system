from django.urls import path

from .views import (
    BookingCreateView,
    BookingListView,
    HoldCreateView,
    HoldDeleteView,
    SeatListView,
)


urlpatterns = [
    path("seats", SeatListView.as_view(), name="seat-list"),
    path("holds", HoldCreateView.as_view(), name="hold-create"),
    path("holds/<uuid:hold_id>", HoldDeleteView.as_view(), name="hold-delete"),
    path("bookings", BookingCreateView.as_view(), name="booking-create"),
    path("bookings/list", BookingListView.as_view(), name="booking-list"),
]