from django.conf import settings
from django.core.validators import FileExtensionValidator, MinValueValidator
from django.db import models


class Profile(models.Model):
    class Role(models.TextChoices):
        CLIENT = "client", "Client"
        LENDER = "lender", "Loueur"

    class VerificationStatus(models.TextChoices):
        PENDING = "pending", "En attente de vérification"
        APPROVED = "approved", "Approuvé"
        REJECTED = "rejected", "Refusé"

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="profile")
    role = models.CharField(max_length=12, choices=Role.choices, default=Role.CLIENT)
    phone = models.CharField(max_length=24)
    business_name = models.CharField(max_length=120, blank=True)
    service_area = models.CharField(max_length=120, blank=True)
    email_verified = models.BooleanField(default=False, verbose_name="E-mail confirmé")
    notify_new_bookings = models.BooleanField(default=True, verbose_name="Nouvelles demandes de location")
    notify_booking_updates = models.BooleanField(default=True, verbose_name="Réponses aux demandes")
    verification_status = models.CharField(
        max_length=12,
        choices=VerificationStatus.choices,
        default=VerificationStatus.PENDING,
    )

    def __str__(self):
        return self.business_name or self.user.get_full_name() or self.user.username


class CategoryCode(models.TextChoices):
    """Codes techniques des catégories (utilisés dans le code, les URL et le JavaScript)."""
    TENTS = "tents", "Tentes et bâches"
    FURNITURE = "furniture", "Tables et chaises"
    SOUND = "sound", "Sonorisation"
    LIGHTING = "lighting", "Éclairage et scène"
    CATERING = "catering", "Matériel de restauration"
    DECOR = "decor", "Décoration"
    OTHER = "other", "Autre matériel"


class Category(models.Model):
    id = models.BigAutoField(primary_key=True, db_column="id_categorie")
    code = models.CharField(max_length=20, unique=True)
    name = models.CharField(max_length=80, unique=True, db_column="nom_categorie", verbose_name="Nom de la catégorie")

    class Meta:
        ordering = ["id"]
        verbose_name = "catégorie"
        verbose_name_plural = "catégories"

    def __str__(self):
        return self.name


class Listing(models.Model):
    class ReviewStatus(models.TextChoices):
        PENDING = "pending", "En attente de validation"
        APPROVED = "approved", "Approuvée"
        REJECTED = "rejected", "Refusée"

    class PriceUnit(models.TextChoices):
        DAY = "day", "par jour"
        EVENT = "event", "par événement"
        ITEM_DAY = "item_day", "par unité et par jour"

    lender = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="listings")
    title = models.CharField(max_length=160)
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="listings", verbose_name="Catégorie")
    custom_material_type = models.CharField(max_length=120, blank=True, verbose_name="Précision sur le matériel")
    description = models.TextField()
    price = models.PositiveIntegerField(validators=[MinValueValidator(1)])
    price_unit = models.CharField(max_length=12, choices=PriceUnit.choices, default=PriceUnit.DAY)
    location = models.CharField(max_length=120, help_text="Ville et commune où se trouve le matériel")
    stock = models.PositiveIntegerField(default=1, validators=[MinValueValidator(1)])
    image_url = models.URLField(blank=True)
    photo = models.FileField(
        upload_to="listing_photos/",
        blank=True,
        validators=[FileExtensionValidator(["jpg", "jpeg", "png", "webp"])],
        verbose_name="Photo du matériel",
    )
    delivery_available = models.BooleanField(default=False)
    setup_available = models.BooleanField(default=False)
    active = models.BooleanField(default=True)
    review_status = models.CharField(
        max_length=12,
        choices=ReviewStatus.choices,
        default=ReviewStatus.PENDING,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.title


class UnavailablePeriod(models.Model):
    listing = models.ForeignKey(Listing, on_delete=models.CASCADE, related_name="unavailable_periods")
    start_date = models.DateField(verbose_name="Date de début")
    end_date = models.DateField(verbose_name="Date de fin")
    note = models.CharField(max_length=120, blank=True, verbose_name="Motif (facultatif)")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["start_date"]

    def clean(self):
        from django.core.exceptions import ValidationError

        if self.start_date and self.end_date and self.end_date < self.start_date:
            raise ValidationError({"end_date": "La date de fin doit être égale ou postérieure à la date de début."})

    def __str__(self):
        return f"{self.listing.title} — {self.start_date} au {self.end_date}"


class BookingRequest(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "En attente"
        ACCEPTED = "accepted", "Acceptée, détails à confirmer"
        DECLINED = "declined", "Refusée"
        CANCELLED = "cancelled", "Annulée par le client"
        COMPLETED = "completed", "Terminée"

    listing = models.ForeignKey(Listing, on_delete=models.PROTECT, related_name="booking_requests")
    client = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="booking_requests")
    event_date = models.DateField()
    end_date = models.DateField()
    quantity = models.PositiveIntegerField(validators=[MinValueValidator(1)])
    event_location = models.CharField(max_length=160)
    contact_phone = models.CharField(max_length=24)
    message = models.TextField(blank=True)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.PENDING)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Demande {self.pk} — {self.listing.title}"


class Review(models.Model):
    class Rating(models.IntegerChoices):
        ONE = 1, "1 étoile"
        TWO = 2, "2 étoiles"
        THREE = 3, "3 étoiles"
        FOUR = 4, "4 étoiles"
        FIVE = 5, "5 étoiles"

    booking = models.OneToOneField(BookingRequest, on_delete=models.CASCADE, related_name="review")
    rating = models.PositiveSmallIntegerField(choices=Rating.choices)
    comment = models.TextField(blank=True, max_length=600)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    @property
    def stars(self):
        return "★" * self.rating + "☆" * (5 - self.rating)

    def __str__(self):
        return f"{self.stars} — {self.booking.listing.title}"


class Favorite(models.Model):
    client = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="favorites")
    listing = models.ForeignKey(Listing, on_delete=models.CASCADE, related_name="favorites")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        constraints = [models.UniqueConstraint(fields=["client", "listing"], name="unique_client_listing_favorite")]

    def __str__(self):
        return f"{self.client} — {self.listing.title}"


class Notification(models.Model):
    class Kind(models.TextChoices):
        NEW_BOOKING = "new_booking", "Nouvelle demande"
        BOOKING_UPDATE = "booking_update", "Mise à jour d'une demande"

    recipient = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="notifications")
    kind = models.CharField(max_length=20, choices=Kind.choices)
    title = models.CharField(max_length=120)
    message = models.CharField(max_length=255)
    link = models.CharField(max_length=255, blank=True)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.title} — {self.recipient}"
