from django.contrib.auth.models import User
from django.core.management.base import BaseCommand

from marketplace.models import Category, CategoryCode, Listing, Profile


class Command(BaseCommand):
    help = "Ajoute des comptes et annonces de démonstration à la base locale."

    def handle(self, *args, **options):
        client, _ = User.objects.get_or_create(username="client_demo", defaults={"email": "client@evenement.ci", "first_name": "Jean", "last_name": "Kouassi"})
        client.set_password("Demo12345!")
        client.save()
        Profile.objects.update_or_create(user=client, defaults={"role": Profile.Role.CLIENT, "phone": "+225 0708091011", "email_verified": True})

        lender, _ = User.objects.get_or_create(username="loueur_demo", defaults={"email": "loueur@evenement.ci", "first_name": "Abidjan", "last_name": "Event"})
        lender.set_password("Demo12345!")
        lender.save()
        Profile.objects.update_or_create(user=lender, defaults={"role": Profile.Role.LENDER, "phone": "+225 0504030201", "business_name": "Abidjan Sono & Event", "service_area": "Abidjan", "email_verified": True, "verification_status": Profile.VerificationStatus.APPROVED})

        samples = [
            ("Pack sonorisation JBL Pro 2000W", CategoryCode.SOUND, "2 enceintes, table de mixage et deux microphones. Installation à confirmer avec le loueur.", 75000, Listing.PriceUnit.DAY, "Cocody, Abidjan", 4, "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1000&q=80"),
            ("Chapiteau blanc 10 × 15 m", CategoryCode.TENTS, "Chapiteau pour cérémonie ou réception. Montage et disponibilité à confirmer.", 250000, Listing.PriceUnit.EVENT, "Marcory, Abidjan", 2, "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1000&q=80"),
            ("Chaises Napoléon dorées", CategoryCode.FURNITURE, "Chaises avec coussin. Indiquez la quantité souhaitée dans votre demande.", 1500, Listing.PriceUnit.ITEM_DAY, "Plateau, Abidjan", 250, "https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&w=1000&q=80"),
            ("Pack éclairage LED pour soirée", CategoryCode.LIGHTING, "Lyres LED et éclairage de piste. Livraison selon la commune.", 60000, Listing.PriceUnit.DAY, "Yopougon, Abidjan", 5, "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1000&q=80"),
            ("Arche décorative pour cérémonie", CategoryCode.DECOR, "Arche décorative et éléments floraux. Modèle et installation à discuter.", 120000, Listing.PriceUnit.EVENT, "Cocody, Abidjan", 3, "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1000&q=80"),
            ("Écran LED extérieur 3 × 2 m", CategoryCode.OTHER, "Écran pour retransmission ou présentation. Technicien à confirmer.", 180000, Listing.PriceUnit.DAY, "Marcory, Abidjan", 2, "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1000&q=80"),
        ]
        for title, category, description, price, unit, location, stock, image in samples:
            listing, _ = Listing.objects.get_or_create(title=title, lender=lender, defaults={"category": Category.objects.get(code=category), "description": description, "price": price, "price_unit": unit, "location": location, "stock": stock, "image_url": image, "review_status": Listing.ReviewStatus.APPROVED})
            if listing.review_status != Listing.ReviewStatus.APPROVED:
                listing.review_status = Listing.ReviewStatus.APPROVED
                listing.save(update_fields=["review_status"])

        self.stdout.write(self.style.SUCCESS("Comptes et annonces de démonstration ajoutés."))
        self.stdout.write("Comptes : client_demo / loueur_demo — mot de passe : Demo12345!")
