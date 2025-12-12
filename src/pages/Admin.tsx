import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Plus, Pencil, Trash2, Loader2, MapPin, Users, Calendar, Compass } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { format } from "date-fns";

interface Destination {
  id: string;
  title: string;
  location: string;
  description: string;
  image_url: string;
  days: number;
  price: number;
  rating: number;
  featured: boolean;
}

interface TourGuide {
  id: string;
  name: string;
  email: string;
  phone: string;
  bio: string;
  image_url: string;
  experience_years: number;
  languages: string[];
  specializations: string[];
  rating: number;
  available: boolean;
}

interface Booking {
  id: string;
  booking_date: string;
  guests: number;
  total_price: number;
  status: string;
  payment_status: string;
  created_at: string;
  profiles: { full_name: string; email: string } | null;
  destinations: { title: string } | null;
  tour_guides: { name: string } | null;
}

interface UserProfile {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  created_at: string;
}

const Admin = () => {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [tourGuides, setTourGuides] = useState<TourGuide[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Destination dialog
  const [isDestinationDialogOpen, setIsDestinationDialogOpen] = useState(false);
  const [editingDestinationId, setEditingDestinationId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [destinationForm, setDestinationForm] = useState({
    title: "",
    location: "",
    description: "",
    image_url: "",
    days: 1,
    price: 0,
    rating: 4.5,
    featured: false,
  });

  // Guide dialog
  const [isGuideDialogOpen, setIsGuideDialogOpen] = useState(false);
  const [editingGuideId, setEditingGuideId] = useState<string | null>(null);
  const [guideForm, setGuideForm] = useState({
    name: "",
    email: "",
    phone: "",
    bio: "",
    image_url: "",
    experience_years: 1,
    languages: "",
    specializations: "",
    rating: 4.5,
    available: true,
  });

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        navigate("/auth");
      } else if (!isAdmin) {
        toast.error("Access denied. Admin only.");
        navigate("/");
      } else {
        fetchAllData();
      }
    }
  }, [user, isAdmin, authLoading, navigate]);

  const fetchAllData = async () => {
    await Promise.all([
      fetchDestinations(),
      fetchTourGuides(),
      fetchBookings(),
      fetchUsers(),
    ]);
    setLoading(false);
  };

  const fetchDestinations = async () => {
    const { data } = await supabase
      .from("destinations")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setDestinations(data);
  };

  const fetchTourGuides = async () => {
    const { data } = await supabase
      .from("tour_guides")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setTourGuides(data);
  };

  const fetchBookings = async () => {
    const { data } = await supabase
      .from("bookings")
      .select(`
        *,
        profiles (full_name, email),
        destinations (title),
        tour_guides (name)
      `)
      .order("created_at", { ascending: false });
    if (data) setBookings(data as unknown as Booking[]);
  };

  const fetchUsers = async () => {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setUsers(data);
  };

  // Destination handlers
  const resetDestinationForm = () => {
    setDestinationForm({
      title: "",
      location: "",
      description: "",
      image_url: "",
      days: 1,
      price: 0,
      rating: 4.5,
      featured: false,
    });
    setEditingDestinationId(null);
  };

  const handleDestinationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (editingDestinationId) {
      const { error } = await supabase
        .from("destinations")
        .update(destinationForm)
        .eq("id", editingDestinationId);
      if (error) toast.error("Failed to update destination");
      else toast.success("Destination updated!");
    } else {
      const { error } = await supabase.from("destinations").insert(destinationForm);
      if (error) toast.error("Failed to add destination");
      else toast.success("Destination added!");
    }

    setIsSubmitting(false);
    setIsDestinationDialogOpen(false);
    resetDestinationForm();
    fetchDestinations();
  };

  const handleEditDestination = (d: Destination) => {
    setDestinationForm({
      title: d.title,
      location: d.location,
      description: d.description || "",
      image_url: d.image_url || "",
      days: d.days,
      price: d.price,
      rating: d.rating,
      featured: d.featured,
    });
    setEditingDestinationId(d.id);
    setIsDestinationDialogOpen(true);
  };

  const handleDeleteDestination = async (id: string) => {
    if (!confirm("Delete this destination?")) return;
    const { error } = await supabase.from("destinations").delete().eq("id", id);
    if (error) toast.error("Failed to delete");
    else {
      toast.success("Deleted!");
      fetchDestinations();
    }
  };

  // Guide handlers
  const resetGuideForm = () => {
    setGuideForm({
      name: "",
      email: "",
      phone: "",
      bio: "",
      image_url: "",
      experience_years: 1,
      languages: "",
      specializations: "",
      rating: 4.5,
      available: true,
    });
    setEditingGuideId(null);
  };

  const handleGuideSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const guideData = {
      name: guideForm.name,
      email: guideForm.email,
      phone: guideForm.phone,
      bio: guideForm.bio,
      image_url: guideForm.image_url,
      experience_years: guideForm.experience_years,
      languages: guideForm.languages.split(",").map(l => l.trim()).filter(Boolean),
      specializations: guideForm.specializations.split(",").map(s => s.trim()).filter(Boolean),
      rating: guideForm.rating,
      available: guideForm.available,
    };

    if (editingGuideId) {
      const { error } = await supabase
        .from("tour_guides")
        .update(guideData)
        .eq("id", editingGuideId);
      if (error) toast.error("Failed to update guide");
      else toast.success("Guide updated!");
    } else {
      const { error } = await supabase.from("tour_guides").insert(guideData);
      if (error) toast.error("Failed to add guide");
      else toast.success("Guide added!");
    }

    setIsSubmitting(false);
    setIsGuideDialogOpen(false);
    resetGuideForm();
    fetchTourGuides();
  };

  const handleEditGuide = (g: TourGuide) => {
    setGuideForm({
      name: g.name,
      email: g.email || "",
      phone: g.phone || "",
      bio: g.bio || "",
      image_url: g.image_url || "",
      experience_years: g.experience_years,
      languages: g.languages?.join(", ") || "",
      specializations: g.specializations?.join(", ") || "",
      rating: g.rating,
      available: g.available,
    });
    setEditingGuideId(g.id);
    setIsGuideDialogOpen(true);
  };

  const handleDeleteGuide = async (id: string) => {
    if (!confirm("Delete this guide?")) return;
    const { error } = await supabase.from("tour_guides").delete().eq("id", id);
    if (error) toast.error("Failed to delete");
    else {
      toast.success("Deleted!");
      fetchTourGuides();
    }
  };

  // Booking handlers
  const updateBookingStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("bookings").update({ status }).eq("id", id);
    if (error) toast.error("Failed to update");
    else {
      toast.success("Status updated!");
      fetchBookings();
    }
  };

  const updatePaymentStatus = async (id: string, payment_status: string) => {
    const { error } = await supabase.from("bookings").update({ payment_status }).eq("id", id);
    if (error) toast.error("Failed to update");
    else {
      toast.success("Payment status updated!");
      fetchBookings();
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to site
          </Link>
          <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage destinations, guides, bookings, and users</p>
        </div>

        <Tabs defaultValue="destinations" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="destinations" className="gap-2">
              <MapPin className="w-4 h-4" />
              <span className="hidden sm:inline">Destinations</span>
            </TabsTrigger>
            <TabsTrigger value="guides" className="gap-2">
              <Compass className="w-4 h-4" />
              <span className="hidden sm:inline">Guides</span>
            </TabsTrigger>
            <TabsTrigger value="bookings" className="gap-2">
              <Calendar className="w-4 h-4" />
              <span className="hidden sm:inline">Bookings</span>
            </TabsTrigger>
            <TabsTrigger value="users" className="gap-2">
              <Users className="w-4 h-4" />
              <span className="hidden sm:inline">Users</span>
            </TabsTrigger>
          </TabsList>

          {/* Destinations Tab */}
          <TabsContent value="destinations">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Destinations ({destinations.length})
                </CardTitle>
                <Dialog open={isDestinationDialogOpen} onOpenChange={(open) => {
                  setIsDestinationDialogOpen(open);
                  if (!open) resetDestinationForm();
                }}>
                  <DialogTrigger asChild>
                    <Button><Plus className="w-4 h-4 mr-2" />Add Destination</Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>{editingDestinationId ? "Edit" : "Add"} Destination</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleDestinationSubmit} className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Title</Label>
                          <Input value={destinationForm.title} onChange={(e) => setDestinationForm({ ...destinationForm, title: e.target.value })} required />
                        </div>
                        <div className="space-y-2">
                          <Label>Location</Label>
                          <Input value={destinationForm.location} onChange={(e) => setDestinationForm({ ...destinationForm, location: e.target.value })} required />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Description</Label>
                        <Textarea value={destinationForm.description} onChange={(e) => setDestinationForm({ ...destinationForm, description: e.target.value })} rows={4} />
                      </div>
                      <div className="space-y-2">
                        <Label>Image URL</Label>
                        <Input value={destinationForm.image_url} onChange={(e) => setDestinationForm({ ...destinationForm, image_url: e.target.value })} />
                      </div>
                      <div className="grid md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label>Days</Label>
                          <Input type="number" min="1" value={destinationForm.days} onChange={(e) => setDestinationForm({ ...destinationForm, days: parseInt(e.target.value) })} />
                        </div>
                        <div className="space-y-2">
                          <Label>Price ($)</Label>
                          <Input type="number" min="0" value={destinationForm.price} onChange={(e) => setDestinationForm({ ...destinationForm, price: parseFloat(e.target.value) })} />
                        </div>
                        <div className="space-y-2">
                          <Label>Rating</Label>
                          <Input type="number" min="0" max="5" step="0.1" value={destinationForm.rating} onChange={(e) => setDestinationForm({ ...destinationForm, rating: parseFloat(e.target.value) })} />
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch checked={destinationForm.featured} onCheckedChange={(checked) => setDestinationForm({ ...destinationForm, featured: checked })} />
                        <Label>Featured</Label>
                      </div>
                      <div className="flex justify-end gap-3">
                        <Button type="button" variant="outline" onClick={() => setIsDestinationDialogOpen(false)}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting}>
                          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                          {editingDestinationId ? "Update" : "Add"}
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Days</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Featured</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {destinations.map((d) => (
                        <TableRow key={d.id}>
                          <TableCell className="font-medium">{d.title}</TableCell>
                          <TableCell>{d.location}</TableCell>
                          <TableCell>{d.days}</TableCell>
                          <TableCell>${d.price}</TableCell>
                          <TableCell>{d.featured ? "Yes" : "No"}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="outline" size="icon" onClick={() => handleEditDestination(d)}><Pencil className="w-4 h-4" /></Button>
                              <Button variant="destructive" size="icon" onClick={() => handleDeleteDestination(d.id)}><Trash2 className="w-4 h-4" /></Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Guides Tab */}
          <TabsContent value="guides">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Compass className="w-5 h-5" />
                  Tour Guides ({tourGuides.length})
                </CardTitle>
                <Dialog open={isGuideDialogOpen} onOpenChange={(open) => {
                  setIsGuideDialogOpen(open);
                  if (!open) resetGuideForm();
                }}>
                  <DialogTrigger asChild>
                    <Button><Plus className="w-4 h-4 mr-2" />Add Guide</Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>{editingGuideId ? "Edit" : "Add"} Tour Guide</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleGuideSubmit} className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Name</Label>
                          <Input value={guideForm.name} onChange={(e) => setGuideForm({ ...guideForm, name: e.target.value })} required />
                        </div>
                        <div className="space-y-2">
                          <Label>Email</Label>
                          <Input type="email" value={guideForm.email} onChange={(e) => setGuideForm({ ...guideForm, email: e.target.value })} />
                        </div>
                      </div>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Phone</Label>
                          <Input value={guideForm.phone} onChange={(e) => setGuideForm({ ...guideForm, phone: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                          <Label>Experience (years)</Label>
                          <Input type="number" min="0" value={guideForm.experience_years} onChange={(e) => setGuideForm({ ...guideForm, experience_years: parseInt(e.target.value) })} />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Bio</Label>
                        <Textarea value={guideForm.bio} onChange={(e) => setGuideForm({ ...guideForm, bio: e.target.value })} rows={3} />
                      </div>
                      <div className="space-y-2">
                        <Label>Image URL</Label>
                        <Input value={guideForm.image_url} onChange={(e) => setGuideForm({ ...guideForm, image_url: e.target.value })} />
                      </div>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Languages (comma-separated)</Label>
                          <Input value={guideForm.languages} onChange={(e) => setGuideForm({ ...guideForm, languages: e.target.value })} placeholder="English, Swahili, French" />
                        </div>
                        <div className="space-y-2">
                          <Label>Specializations (comma-separated)</Label>
                          <Input value={guideForm.specializations} onChange={(e) => setGuideForm({ ...guideForm, specializations: e.target.value })} placeholder="Big Five, Photography" />
                        </div>
                      </div>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Rating</Label>
                          <Input type="number" min="0" max="5" step="0.1" value={guideForm.rating} onChange={(e) => setGuideForm({ ...guideForm, rating: parseFloat(e.target.value) })} />
                        </div>
                        <div className="flex items-center gap-2 pt-6">
                          <Switch checked={guideForm.available} onCheckedChange={(checked) => setGuideForm({ ...guideForm, available: checked })} />
                          <Label>Available</Label>
                        </div>
                      </div>
                      <div className="flex justify-end gap-3">
                        <Button type="button" variant="outline" onClick={() => setIsGuideDialogOpen(false)}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting}>
                          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                          {editingGuideId ? "Update" : "Add"}
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Experience</TableHead>
                        <TableHead>Languages</TableHead>
                        <TableHead>Rating</TableHead>
                        <TableHead>Available</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {tourGuides.map((g) => (
                        <TableRow key={g.id}>
                          <TableCell className="font-medium">{g.name}</TableCell>
                          <TableCell>{g.experience_years} years</TableCell>
                          <TableCell>{g.languages?.join(", ")}</TableCell>
                          <TableCell>{g.rating}</TableCell>
                          <TableCell><Badge variant={g.available ? "default" : "secondary"}>{g.available ? "Yes" : "No"}</Badge></TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="outline" size="icon" onClick={() => handleEditGuide(g)}><Pencil className="w-4 h-4" /></Button>
                              <Button variant="destructive" size="icon" onClick={() => handleDeleteGuide(g.id)}><Trash2 className="w-4 h-4" /></Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Bookings Tab */}
          <TabsContent value="bookings">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Bookings ({bookings.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Customer</TableHead>
                        <TableHead>Destination</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Guests</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Payment</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {bookings.map((b) => (
                        <TableRow key={b.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{b.profiles?.full_name || "N/A"}</p>
                              <p className="text-xs text-muted-foreground">{b.profiles?.email}</p>
                            </div>
                          </TableCell>
                          <TableCell>{b.destinations?.title}</TableCell>
                          <TableCell>{format(new Date(b.booking_date), "MMM dd, yyyy")}</TableCell>
                          <TableCell>{b.guests}</TableCell>
                          <TableCell>${b.total_price}</TableCell>
                          <TableCell>
                            <Select value={b.status} onValueChange={(v) => updateBookingStatus(b.id, v)}>
                              <SelectTrigger className="w-28">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="confirmed">Confirmed</SelectItem>
                                <SelectItem value="cancelled">Cancelled</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Select value={b.payment_status || "pending"} onValueChange={(v) => updatePaymentStatus(b.id, v)}>
                              <SelectTrigger className="w-28">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="paid">Paid</SelectItem>
                                <SelectItem value="refunded">Refunded</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Users ({users.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Joined</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((u) => (
                        <TableRow key={u.id}>
                          <TableCell className="font-medium">{u.full_name || "N/A"}</TableCell>
                          <TableCell>{u.email}</TableCell>
                          <TableCell>{format(new Date(u.created_at), "MMM dd, yyyy")}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Admin;