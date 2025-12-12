import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { MapPin, Clock, Star, Users, Calendar, ArrowLeft, Loader2, Globe, Award } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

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
  bio: string;
  image_url: string;
  experience_years: number;
  languages: string[];
  specializations: string[];
  rating: number;
  available: boolean;
}

const DestinationDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [destination, setDestination] = useState<Destination | null>(null);
  const [tourGuides, setTourGuides] = useState<TourGuide[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingDate, setBookingDate] = useState("");
  const [guests, setGuests] = useState(1);
  const [selectedGuide, setSelectedGuide] = useState<string | null>(null);
  const [specialRequests, setSpecialRequests] = useState("");
  const [isBooking, setIsBooking] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    fetchDestination();
    fetchTourGuides();
  }, [id, user, navigate]);

  const fetchDestination = async () => {
    const { data, error } = await supabase
      .from("destinations")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      toast.error("Failed to load destination");
      navigate("/");
    } else if (data) {
      setDestination(data);
    }
    setLoading(false);
  };

  const fetchTourGuides = async () => {
    const { data } = await supabase
      .from("tour_guides")
      .select("*")
      .eq("available", true)
      .order("rating", { ascending: false });

    if (data) {
      setTourGuides(data);
    }
  };

  const handleBooking = async () => {
    if (!bookingDate) {
      toast.error("Please select a date");
      return;
    }

    if (!destination || !user) return;

    setIsBooking(true);
    const totalPrice = destination.price * guests;

    const { error } = await supabase.from("bookings").insert({
      user_id: user.id,
      destination_id: destination.id,
      booking_date: bookingDate,
      guests,
      total_price: totalPrice,
      guide_id: selectedGuide,
      special_requests: specialRequests || null,
      payment_status: "pending",
      payment_method: "pay_on_arrival",
    });

    if (error) {
      toast.error("Failed to create booking");
    } else {
      toast.success("Booking confirmed! Check your bookings page.");
      navigate("/bookings");
    }
    setIsBooking(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!destination) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Destination not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="relative h-[400px] overflow-hidden">
        <img
          src={destination.image_url || "/placeholder.svg"}
          alt={destination.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="max-w-7xl mx-auto">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-4 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to tours
            </Link>
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="w-5 h-5 text-safari-gold" />
              <span className="text-white/90">{destination.location}</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">{destination.title}</h1>
            <div className="flex flex-wrap items-center gap-4">
              {destination.featured && (
                <Badge className="bg-safari-gold text-safari-brown">Featured</Badge>
              )}
              <div className="flex items-center gap-1 text-white/90">
                <Clock className="w-4 h-4" />
                <span>{destination.days} days</span>
              </div>
              <div className="flex items-center gap-1 text-white/90">
                <Star className="w-4 h-4 fill-safari-gold text-safari-gold" />
                <span>{destination.rating}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Description */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>About This Safari</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  {destination.description || 
                    `Experience the breathtaking beauty of ${destination.location} on this ${destination.days}-day adventure. 
                    Witness incredible wildlife, stunning landscapes, and create memories that will last a lifetime. 
                    Our expert guides will ensure you have the best experience possible, taking you to the most spectacular 
                    viewing spots and sharing their deep knowledge of the local ecosystem and wildlife behaviors.`}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>What's Included</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="grid md:grid-cols-2 gap-3">
                  {[
                    "Professional safari guide",
                    "All park entrance fees",
                    "Accommodation",
                    "All meals during safari",
                    "4x4 safari vehicle",
                    "Airport transfers",
                    "Wildlife viewing",
                    "Photography opportunities"
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-2 text-muted-foreground">
                      <span className="w-2 h-2 rounded-full bg-primary" />
                      {item}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Tour Guides */}
            <Card>
              <CardHeader>
                <CardTitle>Available Tour Guides</CardTitle>
              </CardHeader>
              <CardContent>
                {tourGuides.length === 0 ? (
                  <p className="text-muted-foreground">No tour guides available at the moment.</p>
                ) : (
                  <RadioGroup value={selectedGuide || ""} onValueChange={setSelectedGuide}>
                    <div className="space-y-4">
                      {tourGuides.map((guide) => (
                        <div
                          key={guide.id}
                          className={`flex items-start gap-4 p-4 rounded-lg border transition-colors cursor-pointer ${
                            selectedGuide === guide.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                          }`}
                          onClick={() => setSelectedGuide(guide.id)}
                        >
                          <RadioGroupItem value={guide.id} id={guide.id} className="mt-1" />
                          <img
                            src={guide.image_url || "/placeholder.svg"}
                            alt={guide.name}
                            className="w-16 h-16 rounded-full object-cover"
                          />
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-semibold text-foreground">{guide.name}</h4>
                              <div className="flex items-center gap-1 text-sm">
                                <Star className="w-3 h-3 fill-safari-gold text-safari-gold" />
                                <span>{guide.rating}</span>
                              </div>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{guide.bio}</p>
                            <div className="flex flex-wrap gap-2">
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Award className="w-3 h-3" />
                                <span>{guide.experience_years} years</span>
                              </div>
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Globe className="w-3 h-3" />
                                <span>{guide.languages?.join(", ")}</span>
                              </div>
                            </div>
                            {guide.specializations && guide.specializations.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-2">
                                {guide.specializations.map((spec, i) => (
                                  <Badge key={i} variant="secondary" className="text-xs">
                                    {spec}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </RadioGroup>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Booking Card */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24 shadow-xl border-safari-gold/20">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Book This Tour</span>
                  <span className="text-2xl text-primary">${destination.price}</span>
                </CardTitle>
                <p className="text-sm text-muted-foreground">per person</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Select Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    min={new Date().toISOString().split("T")[0]}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="guests">Number of Guests</Label>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setGuests(Math.max(1, guests - 1))}
                    >
                      -
                    </Button>
                    <div className="flex items-center gap-2 px-4">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium">{guests}</span>
                    </div>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setGuests(guests + 1)}
                    >
                      +
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="requests">Special Requests (optional)</Label>
                  <Textarea
                    id="requests"
                    placeholder="Any dietary requirements, accessibility needs, etc."
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    rows={3}
                  />
                </div>

                {selectedGuide && (
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <p className="text-sm text-primary font-medium">
                      ✓ Guide selected: {tourGuides.find(g => g.id === selectedGuide)?.name}
                    </p>
                  </div>
                )}

                <div className="border-t pt-4 mt-4">
                  <div className="flex justify-between mb-2">
                    <span className="text-muted-foreground">${destination.price} x {guests} guests</span>
                    <span className="font-medium">${destination.price * guests}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="text-primary">${destination.price * guests}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">Payment on arrival</p>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleBooking}
                  disabled={isBooking}
                >
                  {isBooking && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  <Calendar className="mr-2 h-4 w-4" />
                  Book Now
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DestinationDetails;