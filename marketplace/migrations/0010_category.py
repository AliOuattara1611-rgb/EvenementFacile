import django.db.models.deletion
from django.db import migrations, models

CATEGORIES = [
    ("tents", "Tentes et bâches"),
    ("furniture", "Tables et chaises"),
    ("sound", "Sonorisation"),
    ("lighting", "Éclairage et scène"),
    ("catering", "Matériel de restauration"),
    ("decor", "Décoration"),
    ("other", "Autre matériel"),
]


def create_categories(apps, schema_editor):
    Category = apps.get_model("marketplace", "Category")
    for code, name in CATEGORIES:
        Category.objects.get_or_create(code=code, defaults={"name": name})


class Migration(migrations.Migration):
    dependencies = [("marketplace", "0009_alter_bookingrequest_status")]

    operations = [
        migrations.CreateModel(
            name="Category",
            fields=[
                ("id", models.BigAutoField(db_column="id_categorie", primary_key=True, serialize=False)),
                ("code", models.CharField(max_length=20, unique=True)),
                ("name", models.CharField(db_column="nom_categorie", max_length=80, unique=True, verbose_name="Nom de la catégorie")),
            ],
            options={"verbose_name": "catégorie", "verbose_name_plural": "catégories", "ordering": ["id"]},
        ),
        migrations.RunPython(create_categories, migrations.RunPython.noop),
        migrations.AddField(
            model_name="listing",
            name="category_fk",
            field=models.ForeignKey(null=True, on_delete=django.db.models.deletion.PROTECT, related_name="+", to="marketplace.category"),
        ),
    ]
