from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [("marketplace", "0001_initial")]

    operations = [
        migrations.AddField(
            model_name="profile",
            name="verification_status",
            field=models.CharField(
                choices=[
                    ("pending", "En attente de vérification"),
                    ("approved", "Approuvé"),
                    ("rejected", "Refusé"),
                ],
                default="pending",
                max_length=12,
            ),
        ),
        migrations.AddField(
            model_name="listing",
            name="review_status",
            field=models.CharField(
                choices=[
                    ("pending", "En attente de validation"),
                    ("approved", "Approuvée"),
                    ("rejected", "Refusée"),
                ],
                default="pending",
                max_length=12,
            ),
        ),
    ]
