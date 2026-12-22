import difflib
import re

from urllib.parse import quote, urlencode
from django.contrib import messages
from django.contrib.auth import login
from django.contrib.auth import update_session_auth_hash
from django.contrib.auth.decorators import login_required
from django.contrib.auth.forms import PasswordChangeForm
from django.contrib.auth.models import User
from django.contrib.auth.views import LoginView
from django.conf import settings
from django.core import signing
from django.core.mail import send_mail
from django.db.models import Avg, Count, F, IntegerField, OuterRef, Subquery, Sum, Value
from django.db.models.functions import Coalesce
from django.shortcuts import get_object_or_404, redirect, render
from django.urls import reverse
from django.utils import timezone
from django.utils.dateparse import parse_date
from django.views.decorators.http import require_POST

from .forms import (
    ListingForm,
    ProfileEditForm,
    RegistrationForm,
    ResendEmailConfirmationForm,
    UnavailablePeriodForm,
)
from .models import BookingRequest, Category, CategoryCode, Listing, Notification, Profile, Review, UnavailablePeriod


EMAIL_CONFIRMATION_SALT = "marketplace.email-confirmation"
EMAIL_CONFIRMATION_MAX_AGE = 60 * 60 * 48


def send_email_confirmation(request, user):
    token = signing.dumps({"user_id": user.pk, "email": user.email}, salt=EMAIL_CONFIRMATION_SALT)
    confirmation_url = request.build_absolute_uri(reverse("verify_email", kwargs={"token": token}))
    send_mail(
        subject="Confirme ton adresse e-mail — Événement Facile CI",
        message=(
            f"Bonjour {user.first_name or user.username},\n\n"
            "Clique sur le lien ci-dessous pour confirmer que cette adresse e-mail t'appartient. "
            "Le lien est valable pendant 48 heures.\n\n"
            f"{confirmation_url}\n\n"
            "Si tu n'es pas à l'origine de cette demande, ignore ce message."
        ),
        from_email=None,
        recipient_list=[user.email],
    )


def profile_for(user):
    try:
        return user.profile
    except Profile.DoesNotExist:
        return None


def whatsapp_link(phone, message):
    digits = re.sub(r"\D", "", phone or "")
    if digits and not digits.startswith("225"):
        digits = "225" + digits
    return f"https://wa.me/{digits}?text={quote(message)}" if digits else "#"


def public_listings():
    listings = Listing.objects.select_related("category").filter(
        active=True,
        review_status=Listing.ReviewStatus.APPROVED,
        lender__profile__verification_status=Profile.VerificationStatus.APPROVED,
    )
    if settings.EMAIL_VERIFICATION_REQUIRED:
        listings = listings.filter(lender__profile__email_verified=True)
    return listings


def with_lender_ratings(listings):
    return listings.annotate(
        lender_avg_rating=Avg("lender__listings__booking_requests__review__rating"),
        lender_review_count=Count("lender__listings__booking_requests__review", distinct=True),
    )


def home(request):
    category_photos = {
        CategoryCode.TENTS: "photo-1519167758481-83f550bb49b3",
        CategoryCode.FURNITURE: "photo-1586023492125-27b2c045efd7",
        CategoryCode.SOUND: "photo-1598488035139-bdbb2231ce04",
        CategoryCode.LIGHTING: "photo-1516450360452-9312f5e86fc7",
        CategoryCode.CATERING: "photo-1555244162-803834f70033",
        CategoryCode.DECOR: "photo-1520854221256-17451cc331bf",
        CategoryCode.OTHER: "photo-1507504031003-b417219a0fde",
    }
    default_photo = category_photos[CategoryCode.OTHER]
    categories = [
        {
            "key": item.code,
            "label": item.name,
            "image": f"https://images.unsplash.com/{category_photos.get(item.code, default_photo)}?auto=format&fit=crop&w=640&q=80",
        }
        for item in Category.objects.all()
    ]
    featured = with_lender_ratings(public_listings().select_related("lender", "lender__profile"))[:6]
    return render(request, "marketplace/home.html", {"categories": categories, "featured": featured})


def suggest_keywords(keyword):
    words = set()
    for listing in public_listings().values_list("title", "description"):
        for text in listing:
            words.update(re.findall(r"\w{3,}", text.lower()))
    return difflib.get_close_matches(keyword.lower(), words, n=3, cutoff=0.7)


def catalog(request):
    listings = with_lender_ratings(public_listings().select_related("lender", "lender__profile"))
    keyword = request.GET.get("q", "").strip()
    location = request.GET.get("location", "").strip()
    category = request.GET.get("category", "").strip()
    quantity = request.GET.get("quantity", "1").strip()
    event_date = request.GET.get("date", "").strip()

    if keyword:
        listings = listings.filter(title__icontains=keyword) | listings.filter(description__icontains=keyword)
    if location:
        listings = listings.filter(location__icontains=location)
    if category:
        listings = listings.filter(category__code=category)
    try:
        quantity_value = max(1, int(quantity))
    except (TypeError, ValueError):
        quantity_value = 1

    date_feedback = ""
    if event_date:
        selected_date = parse_date(event_date)
        if not selected_date:
            date_feedback = "La date saisie n’est pas valide."
        elif selected_date < timezone.localdate():
            date_feedback = "Choisis une date à partir d’aujourd’hui."
        else:
            listings = listings.exclude(
                unavailable_periods__start_date__lte=selected_date,
                unavailable_periods__end_date__gte=selected_date,
            )

    detail_query = ""
    params = {}
    if quantity_value > 1:
        params["quantity"] = quantity_value
    if event_date and not date_feedback:
        params["date"] = event_date
    if params:
        detail_query = "?" + urlencode(params)

    suggestions = []
    if keyword and not listings.exists():
        suggestions = suggest_keywords(keyword)



    return render(request, "marketplace/catalog.html", {
        "listings": listings.distinct(),
        "categories": Category.objects.values_list("code", "name"),
        "keyword": keyword,
        "location": location,
        "category": category,
        "quantity": quantity_value,
        "event_date": event_date,
        "date_feedback": date_feedback,
        "today": timezone.localdate(),
        "suggestions": suggestions,
        "detail_query": detail_query,
    })


def compare_listings(request):
    raw_ids = request.GET.get("ids", "")
    ids = []
    for value in raw_ids.split(","):
        try:
            listing_id = int(value)
        except (TypeError, ValueError):
            continue
        if listing_id not in ids:
            ids.append(listing_id)
        if len(ids) == 3:
            break
    found = with_lender_ratings(
        public_listings().filter(pk__in=ids).select_related("lender", "lender__profile")
    )
    by_id = {item.pk: item for item in found}
    listings = [by_id[listing_id] for listing_id in ids if listing_id in by_id]
    return render(request, "marketplace/compare.html", {"listings": listings})


def listing_detail(request, pk):
    listing = get_object_or_404(
        public_listings().select_related("lender", "lender__profile").prefetch_related("unavailable_periods"),
        pk=pk,
    )
    lender_profile = profile_for(listing.lender)
    try:
        requested_quantity = max(1, int(request.GET.get("quantity", "1")))
    except (TypeError, ValueError):
        requested_quantity = 1
    requested_date = parse_date(request.GET.get("date", "")) if request.GET.get("date") else None
    message = f"Bonjour, je vous contacte depuis Événement Facile CI au sujet de « {listing.title} » à {listing.location}."
    if requested_quantity > 1:
        message += f" J'aurais besoin de {requested_quantity} unités."
    if requested_date:
        message += f" Mon événement est prévu le {requested_date.strftime('%d/%m/%Y')}."
    message += " Est-ce disponible, et à quel prix final ?"
    contact_url = whatsapp_link(lender_profile.phone if lender_profile else "", message)
    lender_reviews = Review.objects.filter(booking__listing__lender=listing.lender).select_related("booking", "booking__client")
    rating_summary = lender_reviews.aggregate(average=Avg("rating"), count=Count("pk"))
    return render(request, "marketplace/listing_detail.html", {
        "listing": listing,
        "contact_url": contact_url,
        "rating_summary": rating_summary,
        "lender_reviews": lender_reviews[:6],
        "unavailable_periods": listing.unavailable_periods.filter(end_date__gte=timezone.localdate()),
        "requested_quantity": requested_quantity,
        "requested_date": requested_date,
    })


@login_required
def lender_dashboard(request):
    profile = profile_for(request.user)
    if not profile or profile.role != Profile.Role.LENDER:
        messages.error(request, "Cette page est réservée aux loueurs.")
        return redirect("home")
    listings = Listing.objects.filter(lender=request.user).prefetch_related("unavailable_periods")
    rating_summary = Review.objects.filter(booking__listing__lender=request.user).aggregate(average=Avg("rating"), count=Count("pk"))
    return render(request, "marketplace/lender_dashboard.html", {
        "listings": listings,
        "rating_summary": rating_summary,
        "today": timezone.localdate(),
    })


@login_required
def listing_create(request):
    profile = profile_for(request.user)
    if not profile or profile.role != Profile.Role.LENDER:
        messages.error(request, "Créez un compte loueur pour publier du matériel.")
        return redirect("home")
    if settings.EMAIL_VERIFICATION_REQUIRED and not profile.email_verified:
        messages.error(request, "Confirme ton adresse e-mail avant de publier une annonce.")
        return redirect("resend_email_confirmation")
    if profile.verification_status != Profile.VerificationStatus.APPROVED:
        messages.error(request, "Votre compte loueur doit être approuvé par l'administrateur avant de publier des annonces.")
        return redirect("lender_dashboard")
    form = ListingForm(request.POST or None, request.FILES or None)
    if request.method == "POST" and form.is_valid():
        listing = form.save(commit=False)
        listing.lender = request.user
        listing.review_status = Listing.ReviewStatus.APPROVED
        listing.save()
        messages.success(request, "Annonce publiée. Elle est visible dans le catalogue.")
        return redirect("lender_dashboard")
    return render(request, "marketplace/listing_form.html", {"form": form, "heading": "Publier une annonce"})


@login_required
@require_POST
def availability_block_create(request, pk):
    profile = profile_for(request.user)
    listing = get_object_or_404(Listing, pk=pk, lender=request.user)
    if not profile or profile.role != Profile.Role.LENDER:
        messages.error(request, "Seul le loueur propriétaire de l’annonce peut bloquer des dates.")
        return redirect("home")
    form = UnavailablePeriodForm(request.POST, listing=listing)
    if not form.is_valid():
        messages.error(request, "Vérifie les dates et assure-toi que la période ne chevauche pas un autre blocage.")
        return redirect("lender_dashboard")

    period = form.save(commit=False)
    period.listing = listing
    conflicting_requests = BookingRequest.objects.filter(
        listing=listing,
        status__in=[BookingRequest.Status.PENDING, BookingRequest.Status.ACCEPTED],
        event_date__lte=period.end_date,
        end_date__gte=period.start_date,
    )
    if conflicting_requests.exists():
        messages.error(request, "Cette période chevauche une demande en attente ou une réservation confirmée. Traite d’abord cette demande.")
        return redirect("lender_dashboard")
    period.save()
    messages.success(request, f"Les dates du {period.start_date:%d/%m/%Y} au {period.end_date:%d/%m/%Y} sont bloquées pour « {listing.title} ».")
    return redirect("lender_dashboard")


@login_required
@require_POST
def availability_block_delete(request, pk):
    period = get_object_or_404(UnavailablePeriod.objects.select_related("listing"), pk=pk, listing__lender=request.user)
    period.delete()
    messages.success(request, "La période d’indisponibilité a été retirée.")
    return redirect("lender_dashboard")


@login_required
def listing_edit(request, pk):
    profile = profile_for(request.user)
    if not profile or profile.role != Profile.Role.LENDER or (settings.EMAIL_VERIFICATION_REQUIRED and not profile.email_verified) or profile.verification_status != Profile.VerificationStatus.APPROVED:
        messages.error(request, "Seul un compte loueur approuvé peut modifier une annonce.")
        return redirect("home")
    listing = get_object_or_404(Listing, pk=pk, lender=request.user)
    form = ListingForm(request.POST or None, request.FILES or None, instance=listing)
    if request.method == "POST" and form.is_valid():
        form.save()
        messages.success(request, "Modifications enregistrées.")
        return redirect("lender_dashboard")
    return render(request, "marketplace/listing_form.html", {"form": form, "heading": "Modifier l'annonce"})


@login_required
def listing_delete(request, pk):
    listing = get_object_or_404(Listing, pk=pk, lender=request.user)
    if request.method == "POST":
        listing.active = False
        listing.save(update_fields=["active"])
        messages.success(request, "Annonce retirée du catalogue.")
    return redirect("lender_dashboard")


def register(request):
    form = RegistrationForm(request.POST or None)
    if request.method == "POST" and form.is_valid():
        user = form.save()
        if settings.EMAIL_VERIFICATION_REQUIRED:
            try:
                send_email_confirmation(request, user)
            except Exception:
                messages.error(request, "Le compte est créé, mais l'e-mail n'a pas pu être envoyé. Vérifie la configuration d'envoi ou réessaie.")
                return redirect("resend_email_confirmation")
            return render(request, "registration/email_pending.html", {"email": user.email})
        login(request, user)
        messages.success(request, "Ton compte a été créé. Tu peux commencer à utiliser le site.")
        return redirect("lender_dashboard")
    return render(request, "registration/register.html", {"form": form})


def verify_email(request, token):
    try:
        payload = signing.loads(token, salt=EMAIL_CONFIRMATION_SALT, max_age=EMAIL_CONFIRMATION_MAX_AGE)
    except signing.SignatureExpired:
        return render(request, "registration/email_invalid.html", {"expired": True})
    except signing.BadSignature:
        return render(request, "registration/email_invalid.html", {"expired": False})

    user = User.objects.filter(pk=payload.get("user_id"), email__iexact=payload.get("email", "")).first()
    if not user:
        return render(request, "registration/email_invalid.html", {"expired": False})
    profile = profile_for(user)
    if not profile:
        return render(request, "registration/email_invalid.html", {"expired": False})

    profile.email_verified = True
    if profile.verification_status == Profile.VerificationStatus.PENDING:
        profile.verification_status = Profile.VerificationStatus.APPROVED
    profile.save(update_fields=["email_verified", "verification_status"])
    if not user.is_active:
        user.is_active = True
        user.save(update_fields=["is_active"])
    return render(request, "registration/email_verified.html")


def resend_email_confirmation(request):
    if not settings.EMAIL_VERIFICATION_REQUIRED:
        messages.info(request, "La confirmation par e-mail est désactivée pendant les essais.")
        return redirect("login")
    form = ResendEmailConfirmationForm(request.POST or None)
    if request.method == "POST" and form.is_valid():
        email = form.cleaned_data["email"]
        user = User.objects.filter(email__iexact=email).first()
        if user:
            profile = profile_for(user)
            if profile and not profile.email_verified:
                try:
                    send_email_confirmation(request, user)
                except Exception:
                    messages.error(request, "L'e-mail n'a pas pu être envoyé. Vérifie la configuration d'envoi.")
                    return render(request, "registration/resend_confirmation.html", {"form": form})
        messages.success(request, "Si cette adresse correspond à un compte non confirmé, un lien de vérification vient d'être envoyé.")
        return redirect("resend_email_confirmation")
    return render(request, "registration/resend_confirmation.html", {"form": form})


@login_required
def profile_page(request):
    profile = profile_for(request.user)
    if not profile:
        messages.error(request, "Aucun profil n'est associé à ce compte.")
        return redirect("home")
    form = ProfileEditForm(request.user, profile, request.POST or None)
    if request.method == "POST" and form.is_valid():
        email_changed = form.save()
        if email_changed and settings.EMAIL_VERIFICATION_REQUIRED:
            try:
                send_email_confirmation(request, request.user)
                messages.success(request, "Profil enregistré. Clique sur le lien envoyé à ta nouvelle adresse pour la confirmer.")
            except Exception:
                messages.error(request, "Profil enregistré, mais le lien n'a pas pu être envoyé. Tu peux le redemander depuis la page de connexion.")
        else:
            if email_changed:
                messages.success(request, "Profil enregistré. La confirmation d'e-mail est désactivée pendant les essais.")
                return redirect("profile")
            messages.success(request, "Ton profil a été mis à jour.")
        return redirect("profile")
    return render(request, "marketplace/profile.html", {"form": form, "profile": profile})


@login_required
def settings_page(request):
    profile = profile_for(request.user)
    if not profile:
        messages.error(request, "Aucun profil n'est associé à ce compte.")
        return redirect("home")
    password_form = PasswordChangeForm(request.user)

    if request.method == "POST" and request.POST.get("action") == "password":
        password_form = PasswordChangeForm(request.user, request.POST)
        if password_form.is_valid():
            user = password_form.save()
            update_session_auth_hash(request, user)
            messages.success(request, "Ton mot de passe a été modifié.")
            return redirect("settings")

    return render(request, "marketplace/settings.html", {"password_form": password_form})


class RoleBasedLoginView(LoginView):
    template_name = "registration/login.html"

    def get_success_url(self):
        requested_url = self.get_redirect_url()
        if requested_url:
            return requested_url
        profile = profile_for(self.request.user)
        if profile and profile.role == Profile.Role.LENDER:
            return reverse("lender_dashboard")
        return reverse("home")
