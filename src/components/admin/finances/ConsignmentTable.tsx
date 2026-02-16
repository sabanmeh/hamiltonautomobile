"use client";

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { cn, formatDate } from "@/lib/utils";

interface ConsignmentVehicle {
  id: string;
  brand: string;
  model: string;
  year: number;
  ownerName: string;
  feePercent: number;
  startDate: string;
  endDate: string | null;
  status: string;
}

interface ConsignmentTableProps {
  vehicles: ConsignmentVehicle[];
}

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  ACTIVE: {
    label: "Actif",
    className: "bg-green-50 text-green-700 border-green-200",
  },
  PENDING: {
    label: "En attente",
    className: "bg-yellow-50 text-yellow-700 border-yellow-200",
  },
  SOLD: {
    label: "Vendu",
    className: "bg-blue-50 text-blue-700 border-blue-200",
  },
  EXPIRED: {
    label: "Expire",
    className: "bg-gray-50 text-gray-700 border-gray-200",
  },
  CANCELLED: {
    label: "Annule",
    className: "bg-red-50 text-red-700 border-red-200",
  },
};

export function ConsignmentTable({ vehicles }: ConsignmentTableProps) {
  return (
    <Card className="border-admin-border">
      <CardHeader>
        <CardTitle className="text-admin-text-primary">
          Vehicules en depot-vente
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-admin-text-secondary">
                Vehicule
              </TableHead>
              <TableHead className="text-admin-text-secondary">
                Proprietaire
              </TableHead>
              <TableHead className="text-admin-text-secondary text-right">
                Commission %
              </TableHead>
              <TableHead className="text-admin-text-secondary">
                Date de debut
              </TableHead>
              <TableHead className="text-admin-text-secondary">
                Date de fin
              </TableHead>
              <TableHead className="text-admin-text-secondary">
                Statut
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {vehicles.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center text-admin-text-secondary py-8"
                >
                  Aucun vehicule en depot-vente
                </TableCell>
              </TableRow>
            ) : (
              vehicles.map((vehicle) => {
                const statusConfig = STATUS_CONFIG[vehicle.status] ?? {
                  label: vehicle.status,
                  className: "bg-gray-50 text-gray-700 border-gray-200",
                };

                return (
                  <TableRow key={vehicle.id}>
                    <TableCell className="font-medium text-admin-text-primary">
                      {vehicle.brand} {vehicle.model} {vehicle.year}
                    </TableCell>
                    <TableCell className="text-admin-text-primary">
                      {vehicle.ownerName}
                    </TableCell>
                    <TableCell className="text-right font-mono text-admin-text-primary">
                      {vehicle.feePercent}%
                    </TableCell>
                    <TableCell className="text-admin-text-primary">
                      {formatDate(vehicle.startDate)}
                    </TableCell>
                    <TableCell className="text-admin-text-primary">
                      {vehicle.endDate ? formatDate(vehicle.endDate) : "-"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn(statusConfig.className)}
                      >
                        {statusConfig.label}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
