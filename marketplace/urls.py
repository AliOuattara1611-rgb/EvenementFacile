from django.contrib.auth import views as auth_views
from django.urls import path, reverse_lazy

from . import views

urlpatterns = [
    path("", views.home, name="home"),
    path("materiel/", views.catalog, name="catalog"),
    path("comparer/", views.compare_listings, name="compare_listings"),
    path("materiel/<int:pk>/", views.listing_detail, name="listing_detail"),
    path("materiel/ajouter/", views.listing_create, name="listing_create"),
    path("materiel/<int:pk>/modifier/", views.listing_edit, name="listing_edit"),
    path("materiel/<int:pk>/supprimer/", views.listing_delete, name="listing_delete"),
    path("materiel/<int:pk>/indisponibilites/ajouter/", views.availability_block_create, name="availability_block_create"),
    path("indisponibilites/<int:pk>/supprimer/", views.availability_block_delete, name="availability_block_delete"),
    path("espace-loueur/", views.lender_dashboard, name="lender_dashboard"),
    path("mon-profil/", views.profile_page, name="profile"),
    path("parametres/", views.settings_page, name="settings"),
    path("mot-de-passe-oublie/", auth_views.PasswordResetView.as_view(
        template_name="registration/password_reset_form.html",
        email_template_name="registration/password_reset_email.html",
        subject_template_name="registration/password_reset_subject.txt",
        success_url=reverse_lazy("password_reset_done"),
    ), name="password_reset"),
    path("mot-de-passe-envoye/", auth_views.PasswordResetDoneView.as_view(
        template_name="registration/password_reset_done.html",
    ), name="password_reset_done"),
    path("nouveau-mot-de-passe/<uidb64>/<token>/", auth_views.PasswordResetConfirmView.as_view(
        template_name="registration/password_reset_confirm.html",
        success_url=reverse_lazy("password_reset_complete"),
    ), name="password_reset_confirm"),
    path("mot-de-passe-modifie/", auth_views.PasswordResetCompleteView.as_view(
        template_name="registration/password_reset_complete.html",
    ), name="password_reset_complete"),
    path("inscription/", views.register, name="register"),
    path("confirmer-email/<str:token>/", views.verify_email, name="verify_email"),
    path("renvoyer-confirmation/", views.resend_email_confirmation, name="resend_email_confirmation"),
    path("connexion/", views.RoleBasedLoginView.as_view(), name="login"),
    path("deconnexion/", auth_views.LogoutView.as_view(), name="logout"),
]
