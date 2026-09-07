from django.core.management.base import BaseCommand

from booking.models import Seat


class Command(BaseCommand):
    help = "Create the 120 seats for the event."

    def handle(self, *args, **options):
        created_count = 0

        for row in range(1, 11):
            for number in range(1, 13):
                _, created = Seat.objects.get_or_create(
                    row=row,
                    number=number,
                )

                if created:
                    created_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Seat seeding complete. Created {created_count} new seats."
            )
        )