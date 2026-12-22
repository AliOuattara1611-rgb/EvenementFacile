from django.db import migrations


def fill_category(apps, schema_editor):
    """Rattache chaque annonce existante à sa catégorie, d'après l'ancien texte (ex. « sound »)."""
    Listing = apps.get_model("marketplace", "Listing")
    Category = apps.get_model("marketplace", "Category")
    by_code = {c.code: c for c in Category.objects.all()}
    fallback = by_code["other"]
    for listing in Listing.objects.all():
        listing.category_fk = by_code.get(listing.category, fallback)
        listing.save(update_fields=["category_fk"])


def restore_text(apps, schema_editor):
    Listing = apps.get_model("marketplace", "Listing")
    for listing in Listing.objects.select_related("category_fk"):
        if listing.category_fk_id:
            listing.category = listing.category_fk.code
            listing.save(update_fields=["category"])


class Migration(migrations.Migration):
    dependencies = [("marketplace", "0010_category")]
    operations = [migrations.RunPython(fill_category, restore_text)]
