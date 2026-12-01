from django.contrib import admin
from .models import CareerOpportunity, InsurancePartner, PatientFAQ, HospitalLeader


@admin.register(CareerOpportunity)
class CareerOpportunityAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'department', 'employment_type', 'application_deadline', 'status')
    list_filter = ('category', 'status', 'department')
    search_fields = ('title', 'department', 'description')


@admin.register(InsurancePartner)
class InsurancePartnerAdmin(admin.ModelAdmin):
    list_display = ('name', 'coverage_type', 'display_order', 'status')
    list_editable = ('display_order', 'status')
    list_filter = ('status', 'coverage_type')
    search_fields = ('name', 'notes')


@admin.register(PatientFAQ)
class PatientFAQAdmin(admin.ModelAdmin):
    list_display = ('question', 'category', 'display_order', 'status')
    list_editable = ('display_order', 'status')
    list_filter = ('status', 'category')
    search_fields = ('question', 'answer')
    
@admin.register(HospitalLeader)
class HospitalLeaderAdmin(admin.ModelAdmin):
    list_display = ('full_name', 'role_title', 'department', 'show_on_home', 'display_order', 'status')
    list_editable = ('show_on_home', 'display_order', 'status')
    list_filter = ('status', 'show_on_home', 'department')
    search_fields = ('full_name', 'role_title', 'qualifications', 'bio')