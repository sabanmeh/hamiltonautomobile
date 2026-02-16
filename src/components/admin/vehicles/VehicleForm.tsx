"use client"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { toast } from "sonner"
import { Loader2, ArrowLeft, Save } from "lucide-react"

import { cn } from "@/lib/utils"
import { VEHICLE_BRANDS } from "@/lib/constants"
import { createVehicle, updateVehicle } from "@/lib/actions/vehicles"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { TagInput } from "@/components/admin/vehicles/TagInput"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface VehicleFormProps {
  mode: "create" | "edit"
  initialData?: Record<string, unknown>
  categories: { id: string; name: string; slug: string }[]
}

// Maps for French labels
const FUEL_TYPE_OPTIONS = [
  { value: "PETROL", label: "Essence" },
  { value: "DIESEL", label: "Diesel" },
  { value: "HYBRID", label: "Hybride" },
  { value: "PLUGIN_HYBRID", label: "Hybride rechargeable" },
  { value: "ELECTRIC", label: "Electrique" },
  { value: "LPG", label: "GPL" },
  { value: "CNG", label: "GNV" },
  { value: "HYDROGEN", label: "Hydrogene" },
] as const

const TRANSMISSION_OPTIONS = [
  { value: "MANUAL", label: "Manuelle" },
  { value: "AUTOMATIC", label: "Automatique" },
  { value: "SEMI_AUTO", label: "Semi-automatique" },
  { value: "CVT", label: "CVT" },
] as const

const INTERIOR_MATERIAL_OPTIONS = [
  { value: "Cuir", label: "Cuir" },
  { value: "Alcantara", label: "Alcantara" },
  { value: "Tissu", label: "Tissu" },
  { value: "Cuir/Alcantara", label: "Cuir/Alcantara" },
  { value: "Autre", label: "Autre" },
] as const

const STATUS_OPTIONS = [
  { value: "TRANSIT", label: "En transit" },
  { value: "PREPARATION", label: "En preparation" },
  { value: "STOCK", label: "En stock" },
  { value: "RESERVED", label: "Reserve" },
  { value: "SOLD", label: "Vendu" },
  { value: "DELIVERED", label: "Livre" },
] as const

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function toDateString(value: unknown): string {
  if (!value) return ""
  if (value instanceof Date) return value.toISOString().split("T")[0]
  if (typeof value === "string") {
    // Already YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
    // ISO string
    try {
      return new Date(value).toISOString().split("T")[0]
    } catch {
      return ""
    }
  }
  return ""
}

function toNumberString(value: unknown): string {
  if (value === null || value === undefined || value === "") return ""
  return String(Number(value))
}

function buildInitialFormData(initialData?: Record<string, unknown>): Record<string, unknown> {
  if (!initialData) {
    return {
      brand: "",
      model: "",
      variant: "",
      year: "",
      vin: "",
      registrationNumber: "",
      categoryId: "",
      bodyType: "",
      status: "TRANSIT",
      mileage: "",
      fuelType: "",
      transmission: "",
      drivetrain: "",
      engineSize: "",
      engineDescription: "",
      horsePower: "",
      torque: "",
      cylinders: "",
      topSpeed: "",
      acceleration: "",
      co2Emissions: "",
      fuelConsumption: "",
      euroClass: "",
      doors: "",
      seats: "",
      exteriorColor: "",
      interiorColor: "",
      interiorMaterial: "",
      purchasePrice: "",
      sellingPrice: "",
      minPrice: "",
      isNegotiable: true,
      vatIncluded: true,
      vatRate: "",
      isConsignment: false,
      consignorId: "",
      consignmentFeePercent: "",
      consignmentStartDate: "",
      consignmentEndDate: "",
      purchaseDate: "",
      arrivalDate: "",
      firstRegistration: "",
      lastInspection: "",
      warrantyExpiry: "",
      description: "",
      descriptionDe: "",
      descriptionEn: "",
      descriptionIt: "",
      descriptionPt: "",
      highlightedFeatures: [],
      options: [],
      metaTitle: "",
      metaDescription: "",
      virtualTourUrl: "",
      isPublished: false,
      isFeatured: false,
      isNew: false,
    }
  }

  const d = initialData
  return {
    brand: d.brand ?? "",
    model: d.model ?? "",
    variant: d.variant ?? "",
    year: d.year != null ? String(d.year) : "",
    vin: d.vin ?? "",
    registrationNumber: d.registrationNumber ?? "",
    categoryId: d.categoryId ?? "",
    bodyType: d.bodyType ?? "",
    status: d.status ?? "TRANSIT",
    mileage: d.mileage != null ? String(d.mileage) : "",
    fuelType: d.fuelType ?? "",
    transmission: d.transmission ?? "",
    drivetrain: d.drivetrain ?? "",
    engineSize: toNumberString(d.engineSize),
    engineDescription: d.engineDescription ?? "",
    horsePower: toNumberString(d.horsePower),
    torque: toNumberString(d.torque),
    cylinders: toNumberString(d.cylinders),
    topSpeed: toNumberString(d.topSpeed),
    acceleration: toNumberString(d.acceleration),
    co2Emissions: toNumberString(d.co2Emissions),
    fuelConsumption: toNumberString(d.fuelConsumption),
    euroClass: d.euroClass ?? "",
    doors: toNumberString(d.doors),
    seats: toNumberString(d.seats),
    exteriorColor: d.exteriorColor ?? "",
    interiorColor: d.interiorColor ?? "",
    interiorMaterial: d.interiorMaterial ?? "",
    purchasePrice: toNumberString(d.purchasePrice),
    sellingPrice: toNumberString(d.sellingPrice),
    minPrice: toNumberString(d.minPrice),
    isNegotiable: d.isNegotiable ?? true,
    vatIncluded: d.vatIncluded ?? true,
    vatRate: toNumberString(d.vatRate),
    isConsignment: d.isConsignment ?? false,
    consignorId: d.consignorId ?? "",
    consignmentFeePercent: toNumberString(d.consignmentFeePercent),
    consignmentStartDate: toDateString(d.consignmentStartDate),
    consignmentEndDate: toDateString(d.consignmentEndDate),
    purchaseDate: toDateString(d.purchaseDate),
    arrivalDate: toDateString(d.arrivalDate),
    firstRegistration: toDateString(d.firstRegistration),
    lastInspection: toDateString(d.lastInspection),
    warrantyExpiry: toDateString(d.warrantyExpiry),
    description: d.description ?? "",
    descriptionDe: d.descriptionDe ?? "",
    descriptionEn: d.descriptionEn ?? "",
    descriptionIt: d.descriptionIt ?? "",
    descriptionPt: d.descriptionPt ?? "",
    highlightedFeatures: Array.isArray(d.highlightedFeatures) ? d.highlightedFeatures : [],
    options: Array.isArray(d.options) ? d.options : [],
    metaTitle: d.metaTitle ?? "",
    metaDescription: d.metaDescription ?? "",
    virtualTourUrl: d.virtualTourUrl ?? "",
    isPublished: d.isPublished ?? false,
    isFeatured: d.isFeatured ?? false,
    isNew: d.isNew ?? false,
  }
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function VehicleForm({ mode, initialData, categories }: VehicleFormProps) {
  const router = useRouter()
  const [formData, setFormData] = useState<Record<string, unknown>>(
    () => buildInitialFormData(initialData)
  )
  const [isSubmitting, setIsSubmitting] = useState(false)

  // --- Generic change handlers ---

  const handleChange = useCallback(
    (field: string) =>
      (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData((prev) => ({ ...prev, [field]: e.target.value }))
      },
    []
  )

  const handleSelectChange = useCallback(
    (field: string) => (value: string) => {
      setFormData((prev) => ({ ...prev, [field]: value }))
    },
    []
  )

  const handleSwitchChange = useCallback(
    (field: string) => (checked: boolean) => {
      setFormData((prev) => ({ ...prev, [field]: checked }))
    },
    []
  )

  const handleTagChange = useCallback(
    (field: string) => (tags: string[]) => {
      setFormData((prev) => ({ ...prev, [field]: tags }))
    },
    []
  )

  // --- Validation for required fields ---

  const isRequiredFilled =
    String(formData.brand).trim() !== "" &&
    String(formData.model).trim() !== "" &&
    String(formData.year).trim() !== "" &&
    String(formData.categoryId).trim() !== "" &&
    String(formData.mileage).trim() !== "" &&
    String(formData.fuelType).trim() !== "" &&
    String(formData.transmission).trim() !== ""

  // --- Submit handler ---

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isRequiredFilled) {
      toast.error("Veuillez remplir tous les champs obligatoires.")
      return
    }

    setIsSubmitting(true)

    try {
      // Build a clean payload - strip empty strings for optional numeric/date fields
      const payload: Record<string, unknown> = { ...formData }

      // Remove empty optional strings so Zod doesn't complain about empty numbers
      const optionalNumericFields = [
        "engineSize", "horsePower", "torque", "cylinders", "topSpeed",
        "acceleration", "co2Emissions", "fuelConsumption", "doors", "seats",
        "purchasePrice", "sellingPrice", "minPrice", "vatRate",
        "consignmentFeePercent",
      ]
      for (const field of optionalNumericFields) {
        if (payload[field] === "" || payload[field] === undefined) {
          delete payload[field]
        }
      }

      const optionalDateFields = [
        "purchaseDate", "arrivalDate", "firstRegistration",
        "lastInspection", "warrantyExpiry",
        "consignmentStartDate", "consignmentEndDate",
      ]
      for (const field of optionalDateFields) {
        if (payload[field] === "" || payload[field] === undefined) {
          delete payload[field]
        }
      }

      let result: { success: boolean; error?: string }

      if (mode === "create") {
        result = await createVehicle(payload)
      } else {
        const vehicleId = initialData?.id as string
        result = await updateVehicle(vehicleId, payload)
      }

      if (result.success) {
        toast.success(
          mode === "create"
            ? "Vehicule cree avec succes."
            : "Vehicule mis a jour avec succes."
        )
        router.push("/admin/vehicules")
      } else {
        toast.error(result.error ?? "Une erreur est survenue.")
      }
    } catch (error) {
      toast.error("Une erreur inattendue est survenue.")
    } finally {
      setIsSubmitting(false)
    }
  }

  // --- Field helper components ---

  function RequiredMark() {
    return <span className="text-red-500">*</span>
  }

  return (
    <form onSubmit={handleSubmit}>
      <Tabs defaultValue="general" className="w-full">
        <TabsList className="w-full justify-start overflow-x-auto flex-nowrap mb-6">
          <TabsTrigger value="general">Informations generales</TabsTrigger>
          <TabsTrigger value="specs">Specifications</TabsTrigger>
          <TabsTrigger value="appearance">Apparence</TabsTrigger>
          <TabsTrigger value="pricing">Tarification</TabsTrigger>
          <TabsTrigger value="dates">Dates</TabsTrigger>
          <TabsTrigger value="description">Description & Options</TabsTrigger>
          <TabsTrigger value="seo">SEO & Publication</TabsTrigger>
        </TabsList>

        {/* ================================================================ */}
        {/* TAB 1: Informations generales                                    */}
        {/* ================================================================ */}
        <TabsContent value="general" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Brand */}
            <div className="space-y-2">
              <Label htmlFor="brand">
                Marque <RequiredMark />
              </Label>
              <Input
                id="brand"
                list="brand-list"
                value={String(formData.brand)}
                onChange={handleChange("brand")}
                placeholder="Ex: BMW"
                required
              />
              <datalist id="brand-list">
                {VEHICLE_BRANDS.map((brand) => (
                  <option key={brand} value={brand} />
                ))}
              </datalist>
            </div>

            {/* Model */}
            <div className="space-y-2">
              <Label htmlFor="model">
                Modele <RequiredMark />
              </Label>
              <Input
                id="model"
                value={String(formData.model)}
                onChange={handleChange("model")}
                placeholder="Ex: Serie 3"
                required
              />
            </div>

            {/* Variant */}
            <div className="space-y-2">
              <Label htmlFor="variant">Variante</Label>
              <Input
                id="variant"
                value={String(formData.variant)}
                onChange={handleChange("variant")}
                placeholder="Ex: 320d xDrive"
              />
            </div>

            {/* Year */}
            <div className="space-y-2">
              <Label htmlFor="year">
                Annee <RequiredMark />
              </Label>
              <Input
                id="year"
                type="number"
                value={String(formData.year)}
                onChange={handleChange("year")}
                placeholder="Ex: 2024"
                min={1900}
                max={new Date().getFullYear() + 1}
                required
              />
            </div>

            {/* Mileage */}
            <div className="space-y-2">
              <Label htmlFor="mileage">
                Kilometrage (km) <RequiredMark />
              </Label>
              <Input
                id="mileage"
                type="number"
                value={String(formData.mileage)}
                onChange={handleChange("mileage")}
                placeholder="Ex: 45000"
                min={0}
                required
              />
            </div>

            {/* VIN */}
            <div className="space-y-2">
              <Label htmlFor="vin">Numero de chassis (VIN)</Label>
              <Input
                id="vin"
                value={String(formData.vin)}
                onChange={handleChange("vin")}
                placeholder="Ex: WBAXXXXXXXX"
                maxLength={17}
              />
            </div>

            {/* Registration Number */}
            <div className="space-y-2">
              <Label htmlFor="registrationNumber">Numero d&apos;immatriculation</Label>
              <Input
                id="registrationNumber"
                value={String(formData.registrationNumber)}
                onChange={handleChange("registrationNumber")}
                placeholder="Ex: GE 123456"
              />
            </div>

            {/* Category */}
            <div className="space-y-2">
              <Label htmlFor="categoryId">
                Categorie <RequiredMark />
              </Label>
              <Select
                value={String(formData.categoryId)}
                onValueChange={handleSelectChange("categoryId")}
              >
                <SelectTrigger id="categoryId">
                  <SelectValue placeholder="Selectionner une categorie" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Body Type */}
            <div className="space-y-2">
              <Label htmlFor="bodyType">Type de carrosserie</Label>
              <Input
                id="bodyType"
                value={String(formData.bodyType)}
                onChange={handleChange("bodyType")}
                placeholder="Ex: Berline, SUV, Break"
              />
            </div>

            {/* Status (edit mode only) */}
            {mode === "edit" && (
              <div className="space-y-2">
                <Label htmlFor="status">Statut</Label>
                <Select
                  value={String(formData.status)}
                  onValueChange={handleSelectChange("status")}
                >
                  <SelectTrigger id="status">
                    <SelectValue placeholder="Selectionner un statut" />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </TabsContent>

        {/* ================================================================ */}
        {/* TAB 2: Specifications techniques                                 */}
        {/* ================================================================ */}
        <TabsContent value="specs" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Fuel Type */}
            <div className="space-y-2">
              <Label htmlFor="fuelType">
                Type de carburant <RequiredMark />
              </Label>
              <Select
                value={String(formData.fuelType)}
                onValueChange={handleSelectChange("fuelType")}
              >
                <SelectTrigger id="fuelType">
                  <SelectValue placeholder="Selectionner un carburant" />
                </SelectTrigger>
                <SelectContent>
                  {FUEL_TYPE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Transmission */}
            <div className="space-y-2">
              <Label htmlFor="transmission">
                Transmission <RequiredMark />
              </Label>
              <Select
                value={String(formData.transmission)}
                onValueChange={handleSelectChange("transmission")}
              >
                <SelectTrigger id="transmission">
                  <SelectValue placeholder="Selectionner une transmission" />
                </SelectTrigger>
                <SelectContent>
                  {TRANSMISSION_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Drivetrain */}
            <div className="space-y-2">
              <Label htmlFor="drivetrain">Transmission motrice</Label>
              <Input
                id="drivetrain"
                value={String(formData.drivetrain)}
                onChange={handleChange("drivetrain")}
                placeholder="Ex: AWD, RWD, FWD"
              />
            </div>

            {/* Engine Size */}
            <div className="space-y-2">
              <Label htmlFor="engineSize">Cylindree (L)</Label>
              <Input
                id="engineSize"
                type="number"
                step="0.1"
                value={String(formData.engineSize)}
                onChange={handleChange("engineSize")}
                placeholder="Ex: 2.0"
                min={0}
              />
            </div>

            {/* Engine Description */}
            <div className="space-y-2">
              <Label htmlFor="engineDescription">Description du moteur</Label>
              <Input
                id="engineDescription"
                value={String(formData.engineDescription)}
                onChange={handleChange("engineDescription")}
                placeholder="Ex: 2.0L Turbo Diesel"
              />
            </div>

            {/* Horsepower */}
            <div className="space-y-2">
              <Label htmlFor="horsePower">Puissance (ch)</Label>
              <Input
                id="horsePower"
                type="number"
                value={String(formData.horsePower)}
                onChange={handleChange("horsePower")}
                placeholder="Ex: 190"
                min={0}
              />
            </div>

            {/* Torque */}
            <div className="space-y-2">
              <Label htmlFor="torque">Couple (Nm)</Label>
              <Input
                id="torque"
                type="number"
                value={String(formData.torque)}
                onChange={handleChange("torque")}
                placeholder="Ex: 400"
                min={0}
              />
            </div>

            {/* Cylinders */}
            <div className="space-y-2">
              <Label htmlFor="cylinders">Cylindres</Label>
              <Input
                id="cylinders"
                type="number"
                value={String(formData.cylinders)}
                onChange={handleChange("cylinders")}
                placeholder="Ex: 4"
                min={1}
                max={16}
              />
            </div>

            {/* Top Speed */}
            <div className="space-y-2">
              <Label htmlFor="topSpeed">Vitesse max (km/h)</Label>
              <Input
                id="topSpeed"
                type="number"
                value={String(formData.topSpeed)}
                onChange={handleChange("topSpeed")}
                placeholder="Ex: 250"
                min={0}
              />
            </div>

            {/* Acceleration */}
            <div className="space-y-2">
              <Label htmlFor="acceleration">0-100 km/h (s)</Label>
              <Input
                id="acceleration"
                type="number"
                step="0.1"
                value={String(formData.acceleration)}
                onChange={handleChange("acceleration")}
                placeholder="Ex: 7.2"
                min={0}
              />
            </div>

            {/* CO2 Emissions */}
            <div className="space-y-2">
              <Label htmlFor="co2Emissions">Emissions CO2 (g/km)</Label>
              <Input
                id="co2Emissions"
                type="number"
                value={String(formData.co2Emissions)}
                onChange={handleChange("co2Emissions")}
                placeholder="Ex: 120"
                min={0}
              />
            </div>

            {/* Fuel Consumption */}
            <div className="space-y-2">
              <Label htmlFor="fuelConsumption">Consommation (L/100km)</Label>
              <Input
                id="fuelConsumption"
                type="number"
                step="0.1"
                value={String(formData.fuelConsumption)}
                onChange={handleChange("fuelConsumption")}
                placeholder="Ex: 5.4"
                min={0}
              />
            </div>

            {/* Euro Class */}
            <div className="space-y-2">
              <Label htmlFor="euroClass">Norme Euro</Label>
              <Input
                id="euroClass"
                value={String(formData.euroClass)}
                onChange={handleChange("euroClass")}
                placeholder="Ex: Euro 6d"
              />
            </div>

            {/* Doors */}
            <div className="space-y-2">
              <Label htmlFor="doors">Portes</Label>
              <Input
                id="doors"
                type="number"
                value={String(formData.doors)}
                onChange={handleChange("doors")}
                placeholder="Ex: 4"
                min={1}
                max={6}
              />
            </div>

            {/* Seats */}
            <div className="space-y-2">
              <Label htmlFor="seats">Sieges</Label>
              <Input
                id="seats"
                type="number"
                value={String(formData.seats)}
                onChange={handleChange("seats")}
                placeholder="Ex: 5"
                min={1}
                max={12}
              />
            </div>
          </div>
        </TabsContent>

        {/* ================================================================ */}
        {/* TAB 3: Apparence                                                 */}
        {/* ================================================================ */}
        <TabsContent value="appearance" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Exterior Color */}
            <div className="space-y-2">
              <Label htmlFor="exteriorColor">Couleur exterieure</Label>
              <Input
                id="exteriorColor"
                value={String(formData.exteriorColor)}
                onChange={handleChange("exteriorColor")}
                placeholder="Ex: Noir Saphir Metallise"
              />
            </div>

            {/* Interior Color */}
            <div className="space-y-2">
              <Label htmlFor="interiorColor">Couleur interieure</Label>
              <Input
                id="interiorColor"
                value={String(formData.interiorColor)}
                onChange={handleChange("interiorColor")}
                placeholder="Ex: Cognac"
              />
            </div>

            {/* Interior Material */}
            <div className="space-y-2">
              <Label htmlFor="interiorMaterial">Materiau interieur</Label>
              <Select
                value={String(formData.interiorMaterial)}
                onValueChange={handleSelectChange("interiorMaterial")}
              >
                <SelectTrigger id="interiorMaterial">
                  <SelectValue placeholder="Selectionner un materiau" />
                </SelectTrigger>
                <SelectContent>
                  {INTERIOR_MATERIAL_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </TabsContent>

        {/* ================================================================ */}
        {/* TAB 4: Tarification                                              */}
        {/* ================================================================ */}
        <TabsContent value="pricing" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Purchase Price */}
            <div className="space-y-2">
              <Label htmlFor="purchasePrice">Prix d&apos;achat (CHF)</Label>
              <Input
                id="purchasePrice"
                type="number"
                step="0.01"
                value={String(formData.purchasePrice)}
                onChange={handleChange("purchasePrice")}
                placeholder="Ex: 35000"
                min={0}
              />
            </div>

            {/* Selling Price */}
            <div className="space-y-2">
              <Label htmlFor="sellingPrice">Prix de vente (CHF)</Label>
              <Input
                id="sellingPrice"
                type="number"
                step="0.01"
                value={String(formData.sellingPrice)}
                onChange={handleChange("sellingPrice")}
                placeholder="Ex: 42500"
                min={0}
              />
            </div>

            {/* Min Price */}
            <div className="space-y-2">
              <Label htmlFor="minPrice">Prix minimum (CHF)</Label>
              <Input
                id="minPrice"
                type="number"
                step="0.01"
                value={String(formData.minPrice)}
                onChange={handleChange("minPrice")}
                placeholder="Ex: 39000"
                min={0}
              />
            </div>

            {/* VAT Rate */}
            <div className="space-y-2">
              <Label htmlFor="vatRate">Taux TVA (%)</Label>
              <Input
                id="vatRate"
                type="number"
                step="0.01"
                value={String(formData.vatRate)}
                onChange={handleChange("vatRate")}
                placeholder="Ex: 8.1"
                min={0}
                max={100}
              />
            </div>

            {/* Is Negotiable */}
            <div className="flex items-center justify-between rounded-md border border-gray-200 p-4">
              <Label htmlFor="isNegotiable" className="cursor-pointer">
                Prix negociable
              </Label>
              <Switch
                id="isNegotiable"
                checked={Boolean(formData.isNegotiable)}
                onCheckedChange={handleSwitchChange("isNegotiable")}
              />
            </div>

            {/* VAT Included */}
            <div className="flex items-center justify-between rounded-md border border-gray-200 p-4">
              <Label htmlFor="vatIncluded" className="cursor-pointer">
                TVA incluse
              </Label>
              <Switch
                id="vatIncluded"
                checked={Boolean(formData.vatIncluded)}
                onCheckedChange={handleSwitchChange("vatIncluded")}
              />
            </div>
          </div>

          <Separator className="my-6" />

          {/* Consignment section */}
          <div className="space-y-6">
            <div className="flex items-center justify-between rounded-md border border-gray-200 p-4">
              <div>
                <Label htmlFor="isConsignment" className="cursor-pointer">
                  Depot-vente
                </Label>
                <p className="text-sm text-gray-500 mt-0.5">
                  Activer si ce vehicule est en depot-vente
                </p>
              </div>
              <Switch
                id="isConsignment"
                checked={Boolean(formData.isConsignment)}
                onCheckedChange={handleSwitchChange("isConsignment")}
              />
            </div>

            {Boolean(formData.isConsignment) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pl-4 border-l-2 border-gray-200">
                {/* Consignor ID */}
                <div className="space-y-2">
                  <Label htmlFor="consignorId">ID du deposant</Label>
                  <Input
                    id="consignorId"
                    value={String(formData.consignorId)}
                    onChange={handleChange("consignorId")}
                    placeholder="ID du client deposant"
                  />
                </div>

                {/* Commission % */}
                <div className="space-y-2">
                  <Label htmlFor="consignmentFeePercent">Commission (%)</Label>
                  <Input
                    id="consignmentFeePercent"
                    type="number"
                    step="0.01"
                    value={String(formData.consignmentFeePercent)}
                    onChange={handleChange("consignmentFeePercent")}
                    placeholder="Ex: 10"
                    min={0}
                    max={100}
                  />
                </div>

                {/* Start Date */}
                <div className="space-y-2">
                  <Label htmlFor="consignmentStartDate">Date de debut</Label>
                  <Input
                    id="consignmentStartDate"
                    type="date"
                    value={String(formData.consignmentStartDate)}
                    onChange={handleChange("consignmentStartDate")}
                  />
                </div>

                {/* End Date */}
                <div className="space-y-2">
                  <Label htmlFor="consignmentEndDate">Date de fin</Label>
                  <Input
                    id="consignmentEndDate"
                    type="date"
                    value={String(formData.consignmentEndDate)}
                    onChange={handleChange("consignmentEndDate")}
                  />
                </div>
              </div>
            )}
          </div>
        </TabsContent>

        {/* ================================================================ */}
        {/* TAB 5: Dates                                                     */}
        {/* ================================================================ */}
        <TabsContent value="dates" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Purchase Date */}
            <div className="space-y-2">
              <Label htmlFor="purchaseDate">Date d&apos;achat</Label>
              <Input
                id="purchaseDate"
                type="date"
                value={String(formData.purchaseDate)}
                onChange={handleChange("purchaseDate")}
              />
            </div>

            {/* Arrival Date */}
            <div className="space-y-2">
              <Label htmlFor="arrivalDate">Date d&apos;arrivee</Label>
              <Input
                id="arrivalDate"
                type="date"
                value={String(formData.arrivalDate)}
                onChange={handleChange("arrivalDate")}
              />
            </div>

            {/* First Registration */}
            <div className="space-y-2">
              <Label htmlFor="firstRegistration">Premiere mise en circulation</Label>
              <Input
                id="firstRegistration"
                type="date"
                value={String(formData.firstRegistration)}
                onChange={handleChange("firstRegistration")}
              />
            </div>

            {/* Last Inspection */}
            <div className="space-y-2">
              <Label htmlFor="lastInspection">Derniere expertise</Label>
              <Input
                id="lastInspection"
                type="date"
                value={String(formData.lastInspection)}
                onChange={handleChange("lastInspection")}
              />
            </div>

            {/* Warranty Expiry */}
            <div className="space-y-2">
              <Label htmlFor="warrantyExpiry">Fin de garantie</Label>
              <Input
                id="warrantyExpiry"
                type="date"
                value={String(formData.warrantyExpiry)}
                onChange={handleChange("warrantyExpiry")}
              />
            </div>
          </div>
        </TabsContent>

        {/* ================================================================ */}
        {/* TAB 6: Description & Options                                     */}
        {/* ================================================================ */}
        <TabsContent value="description" className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            {/* Description FR */}
            <div className="space-y-2">
              <Label htmlFor="description">Description (FR)</Label>
              <Textarea
                id="description"
                rows={6}
                value={String(formData.description)}
                onChange={handleChange("description")}
                placeholder="Description du vehicule en francais..."
              />
            </div>

            {/* Description DE */}
            <div className="space-y-2">
              <Label htmlFor="descriptionDe">Description (DE)</Label>
              <Textarea
                id="descriptionDe"
                rows={4}
                value={String(formData.descriptionDe)}
                onChange={handleChange("descriptionDe")}
                placeholder="Fahrzeugbeschreibung auf Deutsch..."
              />
            </div>

            {/* Description EN */}
            <div className="space-y-2">
              <Label htmlFor="descriptionEn">Description (EN)</Label>
              <Textarea
                id="descriptionEn"
                rows={4}
                value={String(formData.descriptionEn)}
                onChange={handleChange("descriptionEn")}
                placeholder="Vehicle description in English..."
              />
            </div>

            {/* Description IT */}
            <div className="space-y-2">
              <Label htmlFor="descriptionIt">Description (IT)</Label>
              <Textarea
                id="descriptionIt"
                rows={4}
                value={String(formData.descriptionIt)}
                onChange={handleChange("descriptionIt")}
                placeholder="Descrizione del veicolo in italiano..."
              />
            </div>

            {/* Description PT */}
            <div className="space-y-2">
              <Label htmlFor="descriptionPt">Description (PT)</Label>
              <Textarea
                id="descriptionPt"
                rows={4}
                value={String(formData.descriptionPt)}
                onChange={handleChange("descriptionPt")}
                placeholder="Descricao do veiculo em portugues..."
              />
            </div>
          </div>

          <Separator className="my-6" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Highlighted Features */}
            <div className="space-y-2">
              <Label>Points forts</Label>
              <TagInput
                value={formData.highlightedFeatures as string[]}
                onChange={handleTagChange("highlightedFeatures")}
                placeholder="Ajouter un point fort et appuyer Entree..."
              />
            </div>

            {/* Options */}
            <div className="space-y-2">
              <Label>Options / Equipements</Label>
              <TagInput
                value={formData.options as string[]}
                onChange={handleTagChange("options")}
                placeholder="Ajouter une option et appuyer Entree..."
              />
            </div>
          </div>
        </TabsContent>

        {/* ================================================================ */}
        {/* TAB 7: SEO & Publication                                         */}
        {/* ================================================================ */}
        <TabsContent value="seo" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Meta Title */}
            <div className="space-y-2">
              <Label htmlFor="metaTitle">Meta titre</Label>
              <Input
                id="metaTitle"
                value={String(formData.metaTitle)}
                onChange={handleChange("metaTitle")}
                placeholder="Titre pour les moteurs de recherche"
                maxLength={100}
              />
            </div>

            {/* Virtual Tour URL */}
            <div className="space-y-2">
              <Label htmlFor="virtualTourUrl">URL visite virtuelle</Label>
              <Input
                id="virtualTourUrl"
                value={String(formData.virtualTourUrl)}
                onChange={handleChange("virtualTourUrl")}
                placeholder="https://..."
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="metaDescription">Meta description</Label>
            <Textarea
              id="metaDescription"
              rows={3}
              value={String(formData.metaDescription)}
              onChange={handleChange("metaDescription")}
              placeholder="Description pour les moteurs de recherche"
              maxLength={300}
            />
          </div>

          <Separator className="my-6" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Is Published */}
            <div className="flex items-center justify-between rounded-md border border-gray-200 p-4">
              <div>
                <Label htmlFor="isPublished" className="cursor-pointer">
                  Publie
                </Label>
                <p className="text-sm text-gray-500 mt-0.5">
                  Visible sur le site public
                </p>
              </div>
              <Switch
                id="isPublished"
                checked={Boolean(formData.isPublished)}
                onCheckedChange={handleSwitchChange("isPublished")}
              />
            </div>

            {/* Is Featured */}
            <div className="flex items-center justify-between rounded-md border border-gray-200 p-4">
              <div>
                <Label htmlFor="isFeatured" className="cursor-pointer">
                  Mis en avant
                </Label>
                <p className="text-sm text-gray-500 mt-0.5">
                  Affiche en page d&apos;accueil
                </p>
              </div>
              <Switch
                id="isFeatured"
                checked={Boolean(formData.isFeatured)}
                onCheckedChange={handleSwitchChange("isFeatured")}
              />
            </div>

            {/* Is New */}
            <div className="flex items-center justify-between rounded-md border border-gray-200 p-4">
              <div>
                <Label htmlFor="isNew" className="cursor-pointer">
                  Nouveau
                </Label>
                <p className="text-sm text-gray-500 mt-0.5">
                  Badge &quot;Nouveau&quot; affiche
                </p>
              </div>
              <Switch
                id="isNew"
                checked={Boolean(formData.isNew)}
                onCheckedChange={handleSwitchChange("isNew")}
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* ================================================================ */}
      {/* FORM FOOTER                                                       */}
      {/* ================================================================ */}
      <div className="sticky bottom-0 z-10 flex items-center justify-end gap-3 border-t border-admin-border bg-white py-4 mt-8 -mx-6 px-6">
        <Button type="button" variant="outline" asChild>
          <Link href="/admin/vehicules">
            <ArrowLeft className="h-4 w-4" />
            Annuler
          </Link>
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting || !isRequiredFilled}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Enregistrement...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              {mode === "create" ? "Creer le vehicule" : "Enregistrer les modifications"}
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
