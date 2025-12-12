import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, Users, ArrowLeft, Loader2, CreditCard, X } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { format } from "date-fns";

interface Booking {
  id: string;
  booking_date: string;
  guests: number;
  total_price: number;
  status: string;
  payment_status: string;
  payment_method: string;
  special_requests: string;
  created_at: string;
  destinations: {
    title: string;
    location: string;
    image_url: string;
    days: number;
  };
  tour_guides?: {
    name: string;
    image_url: string;
  };
}

const Bookings = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    fetchBookings();
  }, [user, navigate]);

  const fetchBookings = async () => {
    const { data, error } = await supabase
      .from("bookings")
      .select(`
        *,
        destinations (
          title,
          location,
          image_url,
          days
        ),
        tour_guides (
          name,
          image_url
        )
      `)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setBookings(data as unknown as Booking[]);
    }
    setLoading(false);
  };

  const handleCancelBooking = async (bookingId: string) => {
    const { error } = await supabase
      .from("bookings")
      .update({ status: "cancelled" })
      .eq("id", bookingId);

    if (error) {
      toast.error("Failed to cancel booking");
    } else {
      toast.success("Booking cancelled successfully");
      fetchBookings();
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-500/10 text-green-600 border-green-200";
      case "pending":
        return "bg-yellow-500/10 text-yellow-600 border-yellow-200";
      case "cancelled":
        return "bg-red-500/10 text-red-600 border-red-200";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-green-500/10 text-green-600 border-green-200";
      case "pending":
        return "bg-orange-500/10 text-orange-600 border-orange-200";
      case "refunded":
        return "bg-blue-500/10 text-blue-600 border-blue-200";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to tours
        </Link>

        <h1 className="text-3xl font-bold text-foreground mb-8">My Bookings</h1>

        {bookings.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground mb-4">You haven't made any bookings yet.</p>
              <Button onClick={() => navigate("/")}>Explore Tours</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <Card key={booking.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="flex flex-col md:flex-row">
                  <div className="md:w-48 h-32 md:h-auto">
                    <img
                      src={booking.destinations?.image_url || "/placeholder.svg"}
                      alt={booking.destinations?.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <CardContent className="flex-1 p-6">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-card-foreground mb-2">
                          {booking.destinations?.title}
                        </h3>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground mb-3">
                          <MapPin className="w-4 h-4" />
                          <span>{booking.destinations?.location}</span>
                        </div>
                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-3">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            <span>{format(new Date(booking.booking_date), "MMM dd, yyyy")}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            <span>{booking.guests} guest{booking.guests > 1 ? "s" : ""}</span>
                          </div>
                        </div>
                        {booking.tour_guides && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                            <img
                              src={booking.tour_guides.image_url || "/placeholder.svg"}
                              alt={booking.tour_guides.name}
                              className="w-6 h-6 rounded-full object-cover"
                            />
                            <span>Guide: {booking.tour_guides.name}</span>
                          </div>
                        )}
                        {booking.special_requests && (
                          <p className="text-sm text-muted-foreground italic">
                            "{booking.special_requests}"
                          </p>
                        )}
                      </div>
                      <div className="text-right space-y-2">
                        <div className="flex flex-wrap gap-2 justify-end">
                          <Badge className={getStatusColor(booking.status)}>
                            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                          </Badge>
                          <Badge className={getPaymentStatusColor(booking.payment_status || "pending")}>
                            <CreditCard className="w-3 h-3 mr-1" />
                            {(booking.payment_status || "pending").charAt(0).toUpperCase() + (booking.payment_status || "pending").slice(1)}
                          </Badge>
                        </div>
                        <p className="text-2xl font-bold text-primary">
                          ${booking.total_price}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Booked {format(new Date(booking.created_at), "MMM dd, yyyy")}
                        </p>
                        {booking.status !== "cancelled" && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="outline" size="sm" className="mt-2">
                                <X className="w-3 h-3 mr-1" />
                                Cancel
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Cancel Booking?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to cancel this booking? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Keep Booking</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleCancelBooking(booking.id)}>
                                  Yes, Cancel
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Bookings;