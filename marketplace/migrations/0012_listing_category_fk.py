import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("marketplace", "0011_fill_listing_category")]

    operations = [
        migrations.RemoveField(model_name="listing", name="category"),
        migrations.RenameField(model_name="listing", old_name="category_fk", new_name="category"),
        migrations.AlterField(
            model_name="listing",
            name="category",
            field=models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="listings", to="marketplace.category", verbose_name="Catégorie"),
        ),
    ]
