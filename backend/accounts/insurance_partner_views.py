
from rest_framework import generics, permissions
from rest_framework.exceptions import PermissionDenied

from .models import InsurancePartner
from .serializers import InsurancePartnerSerializer


class InsurancePartnerListCreateView(generics.ListCreateAPIView):
    serializer_class = InsurancePartnerSerializer

    def get_permissions(self):
        if self.request.method == "GET":
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        queryset = InsurancePartner.objects.order_by(
            "display_order", "name"
        )

        if (
            self.request.user.is_authenticated
            and self.request.user.role == "super_admin"
        ):
            return queryset

        return queryset.filter(status="active")

    def perform_create(self, serializer):
        if self.request.user.role != "super_admin":
            raise PermissionDenied(
                "Only the super administrator can add insurance partners."
            )

        serializer.save()


class InsurancePartnerDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = InsurancePartnerSerializer
    lookup_field = "partner_id"

    def get_permissions(self):
        if self.request.method in ["GET", "HEAD", "OPTIONS"]:
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        queryset = InsurancePartner.objects.all()

        if (
            self.request.user.is_authenticated
            and self.request.user.role == "super_admin"
        ):
            return queryset

        return queryset.filter(status="active")

    def check_permissions(self, request):
        super().check_permissions(request)

        if request.method in ["PUT", "PATCH", "DELETE"]:
            if request.user.role != "super_admin":
                raise PermissionDenied(
                    "Only the super administrator can manage insurance partners."
                )
