from django import forms
from django.conf import settings
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth.models import User

from .models import Category, CategoryCode, Listing, Profile, Review, UnavailablePeriod


class RegistrationForm(UserCreationForm):
    email = forms.EmailField(required=True, label="Adresse e-mail")
    phone = forms.CharField(max_length=24, label="Téléphone / WhatsApp")
    business_name = forms.CharField(max_length=120, required=False, label="Nom de l'activité (pour les loueurs)")
    service_area = forms.CharField(max_length=120, required=False, label="Ville / commune d'activité (pour les loueurs)")

    class Meta(UserCreationForm.Meta):
        model = User
        fields = ("username", "first_name", "last_name", "email")
        labels = {
            "username": "Nom d'utilisateur",
            "first_name": "Prénom",
            "last_name": "Nom",
        }

    def clean_email(self):
        email = self.cleaned_data["email"].strip().lower()
        if User.objects.filter(email__iexact=email).exists():
            raise forms.ValidationError("Cette adresse e-mail est déjà utilisée.")
        return email

    def clean(self):
        cleaned_data = super().clean()
        if not cleaned_data.get("business_name", "").strip():
            self.add_error("business_name", "Indique le nom de ton activité de location.")
        if not cleaned_data.get("service_area", "").strip():
            self.add_error("service_area", "Indique la ville ou la commune où tu exerces.")
        return cleaned_data

    def save(self, commit=True):
        user = super().save(commit=False)
        verification_required = settings.EMAIL_VERIFICATION_REQUIRED
        user.is_active = not verification_required
        if commit:
            user.save()
            self.save_m2m()
            Profile.objects.create(
                user=user,
                phone=self.cleaned_data["phone"],
                role=Profile.Role.LENDER,
                business_name=self.cleaned_data.get("business_name", ""),
                service_area=self.cleaned_data.get("service_area", ""),
                verification_status=Profile.VerificationStatus.APPROVED,
                email_verified=not verification_required,
            )
        return user


class ResendEmailConfirmationForm(forms.Form):
    email = forms.EmailField(label="Adresse e-mail")


class ProfileEditForm(forms.Form):
    first_name = forms.CharField(max_length=150, required=False, label="Prénom")
    last_name = forms.CharField(max_length=150, required=False, label="Nom")
    email = forms.EmailField(label="Adresse e-mail")
    phone = forms.CharField(max_length=24, label="Téléphone / WhatsApp")
    business_name = forms.CharField(max_length=120, required=False, label="Nom de l'activité")
    service_area = forms.CharField(max_length=120, required=False, label="Ville / commune d'activité")

    def __init__(self, user, profile, *args, **kwargs):
        self.user = user
        self.profile = profile
        initial = kwargs.pop("initial", {})
        initial.update({
            "first_name": user.first_name,
            "last_name": user.last_name,
            "email": user.email,
            "phone": profile.phone,
            "business_name": profile.business_name,
            "service_area": profile.service_area,
        })
        super().__init__(*args, initial=initial, **kwargs)
        if profile.role != Profile.Role.LENDER:
            self.fields.pop("business_name")
            self.fields.pop("service_area")

    def clean_email(self):
        email = self.cleaned_data["email"].strip().lower()
        if User.objects.filter(email__iexact=email).exclude(pk=self.user.pk).exists():
            raise forms.ValidationError("Cette adresse e-mail est déjà utilisée.")
        return email

    def clean(self):
        cleaned_data = super().clean()
        if self.profile.role == Profile.Role.LENDER:
            if not cleaned_data.get("business_name", "").strip():
                self.add_error("business_name", "Indique le nom de ton activité de location.")
            if not cleaned_data.get("service_area", "").strip():
                self.add_error("service_area", "Indique la ville ou la commune où tu exerces.")
        return cleaned_data

    def save(self):
        email_changed = self.user.email.lower() != self.cleaned_data["email"].lower()
        self.user.first_name = self.cleaned_data["first_name"].strip()
        self.user.last_name = self.cleaned_data["last_name"].strip()
        self.user.email = self.cleaned_data["email"]
        self.user.save(update_fields=["first_name", "last_name", "email"])
        self.profile.phone = self.cleaned_data["phone"].strip()
        self.profile.business_name = self.cleaned_data.get("business_name", self.profile.business_name).strip()
        self.profile.service_area = self.cleaned_data.get("service_area", self.profile.service_area).strip()
        if email_changed:
            self.profile.email_verified = not settings.EMAIL_VERIFICATION_REQUIRED
        self.profile.save(update_fields=["phone", "business_name", "service_area", "email_verified"])
        return email_changed


class ListingForm(forms.ModelForm):
    class Meta:
        model = Listing
        fields = ["title", "category", "custom_material_type", "description", "price", "price_unit", "location", "stock", "photo", "delivery_available", "setup_available"]
        labels = {
            "title": "Nom du matériel",
            "category": "Catégorie",
            "custom_material_type": "Précise le type de matériel",
            "description": "Description",
            "price": "Prix indicatif (FCFA)",
            "price_unit": "Unité du prix",
            "location": "Ville / commune",
            "stock": "Quantité indiquée",
            "photo": "Ajouter une photo (facultatif)",
            "delivery_available": "Livraison possible (à confirmer)",
            "setup_available": "Montage / installation possible (à confirmer)",
        }
        widgets = {
            "custom_material_type": forms.TextInput(attrs={"data-custom-material": "true", "placeholder": "Ex. groupe électrogène, machine à pop-corn"}),
            "description": forms.Textarea(attrs={"rows": 4}),
            "price": forms.NumberInput(attrs={"min": 1}),
            "stock": forms.NumberInput(attrs={"min": 1}),
            "photo": forms.ClearableFileInput(attrs={"accept": "image/jpeg,image/png,image/webp", "capture": "environment"}),
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["category"].empty_label = "Choisis une catégorie"
        other = Category.objects.filter(code=CategoryCode.OTHER).first()
        if other:
            # Le JavaScript s'en sert pour afficher le champ « Précise le type de matériel ».
            self.fields["category"].widget.attrs["data-other-id"] = str(other.pk)

    def clean(self):
        cleaned_data = super().clean()
        category = cleaned_data.get("category")
        is_other = bool(category) and category.code == CategoryCode.OTHER
        material_type = (cleaned_data.get("custom_material_type") or "").strip()
        if is_other and not material_type:
            self.add_error("custom_material_type", "Précise le matériel que tu proposes.")
        elif not is_other:
            cleaned_data["custom_material_type"] = ""
        return cleaned_data

    def clean_photo(self):
        photo = self.cleaned_data.get("photo")
        if not photo:
            return photo
        if photo.size > 5 * 1024 * 1024:
            raise forms.ValidationError("La photo ne doit pas dépasser 5 Mo.")
        signature = photo.read(12)
        photo.seek(0)
        is_jpeg = signature.startswith(b"\xff\xd8\xff")
        is_png = signature.startswith(b"\x89PNG\r\n\x1a\n")
        is_webp = signature.startswith(b"RIFF") and signature[8:12] == b"WEBP"
        if not (is_jpeg or is_png or is_webp):
            raise forms.ValidationError("Choisis une vraie image JPG, PNG ou WebP.")
        return photo


class ReviewForm(forms.ModelForm):
    class Meta:
        model = Review
        fields = ["rating", "comment"]
        labels = {
            "rating": "Ta note",
            "comment": "Commentaire (facultatif)",
        }
        widgets = {
            "rating": forms.Select(attrs={"class": "review-rating-select"}),
            "comment": forms.Textarea(attrs={"rows": 3, "maxlength": 600, "placeholder": "Partage ton expérience avec ce loueur."}),
        }


class UnavailablePeriodForm(forms.ModelForm):
    class Meta:
        model = UnavailablePeriod
        fields = ["start_date", "end_date", "note"]
        widgets = {
            "start_date": forms.DateInput(attrs={"type": "date"}),
            "end_date": forms.DateInput(attrs={"type": "date"}),
            "note": forms.TextInput(attrs={"placeholder": "Ex. matériel déjà loué, entretien"}),
        }

    def __init__(self, *args, listing=None, **kwargs):
        self.listing = listing
        super().__init__(*args, **kwargs)
        self.fields["start_date"].label = "Indisponible à partir du"
        self.fields["end_date"].label = "Jusqu’au"
        self.fields["note"].label = "Motif (facultatif)"

    def clean(self):
        cleaned_data = super().clean()
        start_date = cleaned_data.get("start_date")
        end_date = cleaned_data.get("end_date")
        if start_date and end_date:
            if end_date < start_date:
                self.add_error("end_date", "La date de fin doit être égale ou postérieure à la date de début.")
            elif self.listing and self.listing.unavailable_periods.filter(
                start_date__lte=end_date,
                end_date__gte=start_date,
            ).exists():
                self.add_error(None, "Cette période chevauche déjà une période d’indisponibilité.")
        return cleaned_data
