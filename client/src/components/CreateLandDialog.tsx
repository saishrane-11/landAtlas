import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertLandSchema, type InsertLand, type Owner } from "@shared/schema";
import { useCreateLand, useUpdateLand } from "@/hooks/use-lands";
import { useOwners } from "@/hooks/use-owners";
import { useToast } from "@/hooks/use-toast";

import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
} from "@/components/ui/dialog";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Trash2, Plus, MapPin, X } from "lucide-react";
import { MapView } from "@/components/Map";

// Extend Zod schema for form validation
const formSchema = insertLandSchema;

interface CreateLandDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editLand?: InsertLand & { id: number }; // If provided, we're in edit mode
}

export function CreateLandDialog({ open, onOpenChange, editLand }: CreateLandDialogProps) {
  const { toast } = useToast();
  const createMutation = useCreateLand();
  const updateMutation = useUpdateLand();
  const { data: owners = [] } = useOwners();

  const isEditing = !!editLand;

  const form = useForm<InsertLand>({
    resolver: zodResolver(formSchema),
    defaultValues: editLand || {
      surveyNumber: "",
      village: "",
      district: "",
      area: "",
      centerLat: 0,
      centerLng: 0,
      boundary: [],
      landOwners: [],
    },
  });

  const { fields: ownerFields, append: appendOwner, remove: removeOwner } = useFieldArray({
    control: form.control,
    name: "landOwners",
  });

  const { fields: boundaryFields, append: appendPoint, remove: removePoint } = useFieldArray({
    control: form.control,
    name: "boundary",
  });

  // Watch boundary for live map preview
  const boundaryPreview = form.watch("boundary");

  const onSubmit = async (data: InsertLand) => {
    try {
      if (data.boundary.length < 3) {
        toast({
          title: "Invalid Boundary",
          description: "A land boundary must have at least 3 points.",
          variant: "destructive",
        });
        return;
      }
      
      // Auto-calculate center if 0
      if (data.centerLat === 0 && data.centerLng === 0 && data.boundary.length > 0) {
         data.centerLat = data.boundary[0].lat;
         data.centerLng = data.boundary[0].lng;
      }

      if (isEditing && editLand) {
        await updateMutation.mutateAsync({ id: editLand.id, ...data });
        toast({ title: "Success", description: "Land updated successfully." });
      } else {
        await createMutation.mutateAsync(data);
        toast({ title: "Success", description: "Land created successfully." });
      }
      onOpenChange(false);
      form.reset();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] flex flex-col p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="font-display text-2xl">
            {isEditing ? "Edit Land Record" : "Register New Land"}
          </DialogTitle>
          <DialogDescription>
            Enter survey details, assign owners, and define the boundary.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-2">
          
          {/* LEFT: FORM SCROLL AREA */}
          <ScrollArea className="h-[60vh] lg:h-full p-6 pt-2">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                
                {/* Basic Details */}
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="surveyNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Survey Number</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="area"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Area (e.g., 5 Acres)</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="village"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Village</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="district"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>District</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Owners Section */}
                <div className="space-y-3 p-4 bg-muted/30 rounded-lg border border-border">
                  <div className="flex justify-between items-center">
                    <h4 className="font-semibold text-sm">Land Owners</h4>
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm" 
                      onClick={() => appendOwner({ ownerId: 0, share: 0 })}
                    >
                      <Plus className="w-3 h-3 mr-1" /> Add Owner
                    </Button>
                  </div>
                  
                  {ownerFields.map((field, index) => (
                    <div key={field.id} className="flex gap-2 items-end">
                      <FormField
                        control={form.control}
                        name={`landOwners.${index}.ownerId`}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <Select 
                              onValueChange={(val) => field.onChange(parseInt(val))}
                              value={field.value.toString()}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select Owner" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {owners.map(o => (
                                  <SelectItem key={o.id} value={o.id.toString()}>
                                    {o.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`landOwners.${index}.share`}
                        render={({ field }) => (
                          <FormItem className="w-24">
                            <FormControl>
                              <Input 
                                type="number" 
                                placeholder="%" 
                                {...field}
                                onChange={e => field.onChange(parseFloat(e.target.value))}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon"
                        className="text-destructive hover:text-destructive/80"
                        onClick={() => removeOwner(index)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                  {ownerFields.length === 0 && <p className="text-xs text-muted-foreground italic">No owners assigned.</p>}
                </div>

                {/* Boundary Points */}
                <div className="space-y-3 p-4 bg-muted/30 rounded-lg border border-border">
                  <div className="flex justify-between items-center">
                    <h4 className="font-semibold text-sm">Boundary Points (Lat/Lng)</h4>
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm" 
                      onClick={() => appendPoint({ lat: 0, lng: 0 })}
                    >
                      <MapPin className="w-3 h-3 mr-1" /> Add Point
                    </Button>
                  </div>
                  
                  {boundaryFields.map((field, index) => (
                    <div key={field.id} className="flex gap-2 items-center">
                      <span className="text-xs font-mono text-muted-foreground w-6">#{index+1}</span>
                      <FormField
                        control={form.control}
                        name={`boundary.${index}.lat`}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormControl>
                              <Input 
                                type="number" 
                                step="any"
                                placeholder="Latitude" 
                                {...field}
                                onChange={e => field.onChange(parseFloat(e.target.value))}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`boundary.${index}.lng`}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormControl>
                              <Input 
                                type="number" 
                                step="any"
                                placeholder="Longitude" 
                                {...field}
                                onChange={e => field.onChange(parseFloat(e.target.value))}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon"
                        onClick={() => removePoint(index)}
                      >
                        <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                      </Button>
                    </div>
                  ))}
                </div>

                {/* Submit Area */}
                <div className="flex justify-end gap-3 pt-4 border-t">
                  <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                  <Button 
                    type="submit" 
                    className="bg-primary hover:bg-primary/90"
                    disabled={createMutation.isPending || updateMutation.isPending}
                  >
                    {(createMutation.isPending || updateMutation.isPending) 
                      ? "Saving..." 
                      : (isEditing ? "Update Land Record" : "Create Land Record")}
                  </Button>
                </div>

              </form>
            </Form>
          </ScrollArea>

          {/* RIGHT: MAP PREVIEW */}
          <div className="h-[40vh] lg:h-full bg-muted border-t lg:border-t-0 lg:border-l border-border relative">
             <div className="absolute top-4 left-4 z-10 bg-background/90 px-3 py-1 rounded-full text-xs font-medium shadow-sm border border-border">
               Live Boundary Preview
             </div>
             <MapView 
               lands={[]} 
               previewPolygon={boundaryPreview}
             />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
