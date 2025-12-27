import { useState } from "react";
import { Link } from "wouter";
import { useAdminLands, useDeleteLand } from "@/hooks/use-lands";
import { useOwners, useDeleteOwner, useCreateOwner, useUpdateOwner } from "@/hooks/use-owners";
import { CreateLandDialog } from "@/components/CreateLandDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Map, Users, Plus, Pencil, Trash2, Search, LogOut, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { InsertLand, InsertOwner, Owner } from "@shared/schema";

export default function AdminDashboard() {
  const [isLandDialogOpen, setIsLandDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("lands");
  const [editingLand, setEditingLand] = useState<(InsertLand & { id: number }) | undefined>();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Navbar */}
      <nav className="border-b border-border bg-card px-6 h-16 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-2 font-display font-bold text-xl">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-white text-sm">LT</span>
          </div>
          <span>Admin Dashboard</span>
        </div>
        <Link href="/">
          <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </Link>
      </nav>

      <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Overview</h1>
            <p className="text-muted-foreground">Manage land records, boundaries, and ownership details.</p>
          </div>
          
          <div className="flex gap-2">
            {activeTab === "lands" ? (
              <Button onClick={() => { setEditingLand(undefined); setIsLandDialogOpen(true); }} className="shadow-lg shadow-primary/20">
                <Plus className="w-4 h-4 mr-2" /> Add New Land
              </Button>
            ) : (
              <CreateOwnerButton />
            )}
          </div>
        </div>

        <Tabs defaultValue="lands" className="w-full" onValueChange={setActiveTab}>
          <TabsList className="mb-6 bg-muted/50 p-1">
            <TabsTrigger value="lands" className="px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm">
              <Map className="w-4 h-4 mr-2" /> Lands
            </TabsTrigger>
            <TabsTrigger value="owners" className="px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm">
              <Users className="w-4 h-4 mr-2" /> Owners
            </TabsTrigger>
          </TabsList>

          <TabsContent value="lands" className="space-y-4">
            <LandsTable onEdit={(land) => { setEditingLand(land); setIsLandDialogOpen(true); }} />
          </TabsContent>

          <TabsContent value="owners" className="space-y-4">
            <OwnersTable />
          </TabsContent>
        </Tabs>
      </main>

      {/* Shared Dialog for Create/Edit Land */}
      <CreateLandDialog 
        open={isLandDialogOpen} 
        onOpenChange={(open) => {
          setIsLandDialogOpen(open);
          if (!open) setEditingLand(undefined);
        }}
        editLand={editingLand}
      />
    </div>
  );
}

// --- SUB COMPONENTS ---

function LandsTable({ onEdit }: { onEdit: (land: InsertLand & { id: number }) => void }) {
  const { data: lands, isLoading } = useAdminLands();
  const deleteMutation = useDeleteLand();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");

  if (isLoading) return <div className="p-10 flex justify-center"><Loader2 className="animate-spin text-primary" /></div>;

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this land record?")) {
      await deleteMutation.mutateAsync(id);
      toast({ title: "Deleted", description: "Land record removed." });
    }
  };

  const filteredLands = lands?.filter(l => 
    l.surveyNumber.toLowerCase().includes(searchTerm.toLowerCase()) || 
    l.village.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
      <div className="p-4 border-b border-border flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by Survey No or Village..." 
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="text-sm text-muted-foreground ml-auto">
          Total: {filteredLands.length} Records
        </div>
      </div>

      <Table>
        <TableHeader className="bg-muted/30">
          <TableRow>
            <TableHead>Survey No</TableHead>
            <TableHead>Village</TableHead>
            <TableHead>District</TableHead>
            <TableHead>Area</TableHead>
            <TableHead>Owners</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredLands.length === 0 ? (
             <TableRow>
               <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No records found</TableCell>
             </TableRow>
          ) : (
            filteredLands.map((land) => (
              <TableRow key={land.id}>
                <TableCell className="font-medium">{land.surveyNumber}</TableCell>
                <TableCell>{land.village}</TableCell>
                <TableCell>{land.district}</TableCell>
                <TableCell>{land.area}</TableCell>
                <TableCell>{land.landOwners.length}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="icon" onClick={() => onEdit(land)}>
                      <Pencil className="w-4 h-4 text-blue-500" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(land.id)}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

function OwnersTable() {
  const { data: owners, isLoading } = useOwners();
  const deleteMutation = useDeleteOwner();
  const updateMutation = useUpdateOwner();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [editingOwner, setEditingOwner] = useState<Owner | null>(null);

  if (isLoading) return <div className="p-10 flex justify-center"><Loader2 className="animate-spin text-primary" /></div>;

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure? This will fail if the owner is assigned to lands.")) {
      try {
        await deleteMutation.mutateAsync(id);
        toast({ title: "Deleted", description: "Owner removed." });
      } catch (e) {
        toast({ title: "Error", description: "Could not delete owner.", variant: "destructive" });
      }
    }
  };

  const filteredOwners = owners?.filter(o => 
    o.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (o.contact && o.contact.includes(searchTerm))
  ) || [];

  return (
    <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
      <div className="p-4 border-b border-border">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search owners..." 
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>
      <Table>
        <TableHeader className="bg-muted/30">
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredOwners.map((owner) => (
            <TableRow key={owner.id}>
              <TableCell className="font-mono text-xs">{owner.id}</TableCell>
              <TableCell className="font-medium">{owner.name}</TableCell>
              <TableCell>{owner.contact || "-"}</TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" size="icon" onClick={() => setEditingOwner(owner)}>
                    <Pencil className="w-4 h-4 text-blue-500" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(owner.id)}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Edit Owner Dialog */}
      <Dialog open={!!editingOwner} onOpenChange={(open) => !open && setEditingOwner(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Owner</DialogTitle>
          </DialogHeader>
          <OwnerForm 
            initialData={editingOwner || undefined} 
            onSubmit={async (data) => {
              if (editingOwner) {
                await updateMutation.mutateAsync({ id: editingOwner.id, ...data });
                setEditingOwner(null);
                toast({ title: "Updated", description: "Owner details updated." });
              }
            }}
            onCancel={() => setEditingOwner(null)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CreateOwnerButton() {
  const [open, setOpen] = useState(false);
  const createMutation = useCreateOwner();
  const { toast } = useToast();

  return (
    <>
      <Button onClick={() => setOpen(true)} className="shadow-lg shadow-primary/20">
        <Plus className="w-4 h-4 mr-2" /> Add Owner
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Owner</DialogTitle>
          </DialogHeader>
          <OwnerForm 
            onSubmit={async (data) => {
              await createMutation.mutateAsync(data);
              setOpen(false);
              toast({ title: "Created", description: "Owner added successfully." });
            }}
            onCancel={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}

function OwnerForm({ initialData, onSubmit, onCancel }: { 
  initialData?: Partial<InsertOwner>, 
  onSubmit: (data: InsertOwner) => Promise<void>,
  onCancel: () => void
}) {
  const [name, setName] = useState(initialData?.name || "");
  const [contact, setContact] = useState(initialData?.contact || "");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit({ name, contact });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>Full Name</Label>
        <Input value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div className="space-y-2">
        <Label>Contact Info (Phone/Email)</Label>
        <Input value={contact} onChange={(e) => setContact(e.target.value)} />
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={loading}>{loading ? "Saving..." : "Save"}</Button>
      </DialogFooter>
    </form>
  );
}
