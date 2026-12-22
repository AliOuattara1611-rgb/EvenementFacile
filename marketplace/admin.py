from django.contrib import admin, messages
from django.conf import settings

from .models import BookingRequest, Category, Favorite, Listing, Notification, Profile, Review, UnavailablePeriod


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "code")
    search_fields = ("name", "code")


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "role", "email_verified", "verification_status", "phone", "business_name", "service_area")
    list_filter = ("role", "email_verified", "verification_status")
    search_fields = ("user__username", "user__email", "phone", "business_name")
    actions = ("approve_lenders", "reject_lenders")
    readonly_fields = ("email_verified",)

    @admin.action(description="Approuver les profils loueurs sélectionnés")
    def approve_lenders(self, request, queryset):
        eligible = queryset.filter(role=Profile.Role.LENDER)
        if settings.EMAIL_VERIFICATION_REQUIRED:
            eligible = eligible.filter(email_verified=True)
        approved_count = eligible.update(verification_status=Profile.VerificationStatus.APPROVED)
        if approved_count:
            self.message_user(request, f"{approved_count} profil(s) loueur approuvé(s).", messages.SUCCESS)
        blocked_count = queryset.filter(role=Profile.Role.LENDER, email_verified=False).count() if settings.EMAIL_VERIFICATION_REQUIRED else 0
        if blocked_count:
            self.message_user(request, f"{blocked_count} profil(s) ignoré(s) : l'adresse e-mail doit d'abord être confirmée.", messages.WARNING)

    @admin.action(description="Refuser les profils loueurs sélectionnés")
    def reject_lenders(self, request, queryset):
        queryset.filter(role=Profile.Role.LENDER).update(verification_status=Profile.VerificationStatus.REJECTED)


@admin.register(Listing)
class ListingAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "custom_material_type", "lender", "review_status", "price", "location", "stock", "active")
    list_filter = ("review_status", "category", "active", "location")
    search_fields = ("title", "custom_material_type", "description", "location", "lender__username")
    actions = ("approve_listings", "reject_listings")

    @admin.action(description="Approuver les annonces sélectionnées")
    def approve_listings(self, request, queryset):
        approved_lenders = Profile.objects.filter(
            role=Profile.Role.LENDER,
            verification_status=Profile.VerificationStatus.APPROVED,
        )
        if settings.EMAIL_VERIFICATION_REQUIRED:
            approved_lenders = approved_lenders.filter(email_verified=True)
        approved_lender_ids = approved_lenders.values_list("user_id", flat=True)
        approved_count = queryset.filter(lender_id__in=approved_lender_ids).update(review_status=Listing.ReviewStatus.APPROVED)
        if approved_count:
            self.message_user(request, f"{approved_count} annonce(s) approuvée(s).", messages.SUCCESS)
        blocked_count = queryset.exclude(lender_id__in=approved_lender_ids).count()
        if blocked_count:
            self.message_user(request, f"{blocked_count} annonce(s) ignorée(s) : le profil loueur ou son e-mail n'est pas approuvé.", messages.WARNING)

    @admin.action(description="Refuser les annonces sélectionnées")
    def reject_listings(self, request, queryset):
        queryset.update(review_status=Listing.ReviewStatus.REJECTED)


@admin.register(BookingRequest)
class BookingRequestAdmin(admin.ModelAdmin):
    list_display = ("id", "listing", "client", "event_date", "quantity", "status", "created_at")
    list_filter = ("status", "event_date")


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ("booking", "rating", "created_at")
    list_filter = ("rating", "created_at")
    search_fields = ("booking__listing__title", "booking__client__username", "comment")


@admin.register(Favorite)
class FavoriteAdmin(admin.ModelAdmin):
    list_display = ("client", "listing", "created_at")
    search_fields = ("client__username", "listing__title")


@admin.register(UnavailablePeriod)
class UnavailablePeriodAdmin(admin.ModelAdmin):
    list_display = ("listing", "start_date", "end_date", "note")
    list_filter = ("start_date", "end_date")
    search_fields = ("listing__title", "listing__lender__username", "note")


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ("title", "recipient", "kind", "is_read", "created_at")
    list_filter = ("kind", "is_read", "created_at")
    search_fields = ("title", "message", "recipient__username", "recipient__email")
