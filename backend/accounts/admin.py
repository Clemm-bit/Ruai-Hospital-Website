from django.contrib import admin
from .models import CareerOpportunity


@admin.register(CareerOpportunity)
class CareerOpportunityAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'department', 'employment_type', 'application_deadline', 'status')
    list_filter = ('category', 'status', 'department')
    search_fields = ('title', 'department', 'description')