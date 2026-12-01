from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager


class UserManager(BaseUserManager):

    def create_user(self, email, full_name, password=None, **extra_fields):
        if not email:
            raise ValueError("An email address is required")

        email = self.normalize_email(email)

        user = self.model(
            email=email,
            full_name=full_name,
            **extra_fields
        )

        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()

        user.save(using=self._db)
        return user

    def create_superuser(self, email, full_name, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("role", "super_admin")

        if not extra_fields["is_staff"]:
            raise ValueError("A superuser must have is_staff=True")

        if not extra_fields["is_superuser"]:
            raise ValueError("A superuser must have is_superuser=True")

        return self.create_user(
            email=email,
            full_name=full_name,
            password=password,
            **extra_fields
        )


class User(AbstractBaseUser):

    ROLE_CHOICES = [
        ("patient", "Patient"),
        ("doctor", "Doctor"),
        ("receptionist", "Receptionist"),
        ("admin", "Admin"),
        ("super_admin", "Super Admin"),
    ]

    user_id = models.AutoField(
        primary_key=True,
        db_column="user_id"
    )

    full_name = models.CharField(max_length=150)

    email = models.EmailField(max_length=150, unique=True)

    phone = models.CharField(
        max_length=20,
        unique=True,
        null=True,
        blank=True
    )

    role = models.CharField(max_length=20, choices=ROLE_CHOICES)

    is_active = models.BooleanField(default=True)

    is_staff = models.BooleanField(default=False)

    is_superuser = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    objects = UserManager()

    USERNAME_FIELD = "email"

    REQUIRED_FIELDS = ["full_name"]

    class Meta:
        db_table = "users"
        managed = False

    def __str__(self):
        return self.email

    def get_full_name(self):
        return self.full_name

    def has_perm(self, perm, obj=None):
        return self.is_active and self.is_superuser

    def has_module_perms(self, app_label):
        return self.is_active and self.is_superuser

class CareerOpportunity(models.Model):
    opportunity_id = models.AutoField(primary_key=True)
    title = models.CharField(max_length=150)
    category = models.CharField(max_length=20)  # 'vacancy' or 'internship'
    department = models.CharField(max_length=100)
    employment_type = models.CharField(max_length=60)
    location = models.CharField(max_length=100, default='Ruai, Nairobi')
    description = models.TextField()
    requirements = models.TextField(blank=True, null=True)
    application_deadline = models.DateField()
    status = models.CharField(max_length=20, default='open')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = 'career_opportunities'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.title} ({self.category})"
    
class InsurancePartner(models.Model):
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('inactive', 'Inactive'),
    ]

    partner_id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=120)
    logo_url = models.CharField(max_length=255, blank=True, null=True)
    coverage_type = models.CharField(max_length=100, default='Outpatient & Inpatient')
    notes = models.CharField(max_length=255, blank=True, null=True)
    display_order = models.IntegerField(default=1)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='active')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = 'insurance_partners'
        ordering = ['display_order', 'name']

    def __str__(self):
        return self.name


class PatientFAQ(models.Model):
    STATUS_CHOICES = [
        ('published', 'Published'),
        ('draft', 'Draft'),
    ]

    faq_id = models.AutoField(primary_key=True)
    question = models.CharField(max_length=255)
    answer = models.TextField()
    category = models.CharField(max_length=80, default='General')
    display_order = models.IntegerField(default=1)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='published')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = 'patient_faqs'
        ordering = ['display_order', 'faq_id']
        verbose_name = 'Patient FAQ'
        verbose_name_plural = 'Patient FAQs'

    def __str__(self):
        return self.question


class HospitalLeader(models.Model):
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('inactive', 'Inactive'),
    ]

    leader_id = models.AutoField(primary_key=True)
    full_name = models.CharField(max_length=120)
    role_title = models.CharField(max_length=120)
    department = models.CharField(max_length=100, blank=True, null=True)
    qualifications = models.CharField(max_length=255, blank=True, null=True)
    bio = models.TextField(blank=True, null=True)
    photo_url = models.CharField(max_length=255, blank=True, null=True)
    show_on_home = models.BooleanField(default=True)
    display_order = models.IntegerField(default=1)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='active')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = 'hospital_leaders'
        ordering = ['display_order', 'leader_id']

    def __str__(self):
        return f"{self.full_name} - {self.role_title}"