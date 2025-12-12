import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import heroVideo from '../assets/videos/hero.mp4';


import { Search, MapPin, Calendar, Users, Star, Clock, Menu, LogOut, User, Settings } from "lucide-react";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import heroImage from "@/assets/safari-hero.jpg";

interface Destination {
  id: string;
  title: string;
  location: string;
  image_url: string;
  days: number;
  price: number;
  rating: number;
  featured: boolean;
}

const Index = () => {
  const { user, isAdmin, signOut, loading } = useAuth();
  const navigate = useNavigate();
  
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredDestinations, setFilteredDestinations] = useState<Destination[]>([]);

  useEffect(() => {
    fetchDestinations();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredDestinations(destinations);
    } else {
      const filtered = destinations.filter(
        (d) =>
          d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          d.location.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredDestinations(filtered);
    }
  }, [searchQuery, destinations]);

  const fetchDestinations = async () => {
    const { data } = await supabase
      .from("destinations")
      .select("*")
      .order("featured", { ascending: false });

    if (data) {
      setDestinations(data);
      setFilteredDestinations(data);
    }
  };

  const handleViewDetails = (id: string) => {
    if (!user) {
      navigate("/auth");
    } else {
      navigate(`/destination/${id}`);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2">
              <MapPin className="w-6 h-6 text-primary" />
              <span className="text-xl font-bold text-foreground">Safari Adventures</span>
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              <a href="#destinations" className="text-sm text-foreground hover:text-primary transition-colors">Destinations</a>
              <a href="#about" className="text-sm text-foreground hover:text-primary transition-colors">About</a>
              <a href="#contact" className="text-sm text-foreground hover:text-primary transition-colors">Contact</a>
            </nav>
            <div className="flex items-center gap-3">
              {loading ? null : user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="gap-2">
                      <User className="w-4 h-4" />
                      <span className="hidden sm:inline">Account</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => navigate("/bookings")}>
                      <Calendar className="w-4 h-4 mr-2" />
                      My Bookings
                    </DropdownMenuItem>
                    {isAdmin && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => navigate("/admin")}>
                          <Settings className="w-4 h-4 mr-2" />
                          Admin Panel
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleSignOut}>
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button size="sm" onClick={() => navigate("/auth")}>
                  Sign In
                </Button>
              )}
              <Button size="sm" variant="ghost" className="md:hidden">
                <Menu className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero with Search */}
      <section className="relative h-[500px] overflow-hidden">
   <video
    autoPlay
    loop
    muted
    playsInline
    className="absolute inset-0 w-full h-full object-cover"
  >
    <source src={heroVideo} type="video/mp4" />
    Your browser does not support the video tag.
  </video>
  <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-black/30"></div>
  <div className="relative z-10 max-w-4xl mx-auto px-4 h-full flex flex-col items-center justify-center text-center">
    <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 animate-fade-in">
      Discover Your Next Safari Adventure
    </h1>
    <p className="text-lg md:text-xl text-white/90 mb-8 max-w-2xl">
      Experience the wildlife and landscapes of Africa with expert guides
    </p>   
          {/* Search Box */}
          <Card className="w-full max-w-3xl shadow-2xl">
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search destinations..." 
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Button className="md:w-auto w-full">
                  <Search className="w-4 h-4 mr-2" />
                  Search
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-primary py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-3xl font-bold text-primary-foreground">500+</div>
              <div className="text-sm text-primary-foreground/80">Safari Tours</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary-foreground">25+</div>
              <div className="text-sm text-primary-foreground/80">Countries</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary-foreground">50K+</div>
              <div className="text-sm text-primary-foreground/80">Happy Travelers</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary-foreground">4.9/5</div>
              <div className="text-sm text-primary-foreground/80">Average Rating</div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-12">
        {/* Featured Tours */}
        <section id="destinations" className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-2">
                {searchQuery ? `Search Results for "${searchQuery}"` : "Featured Safari Tours"}
              </h2>
              <p className="text-muted-foreground">
                {searchQuery 
                  ? `${filteredDestinations.length} destination${filteredDestinations.length !== 1 ? "s" : ""} found`
                  : "Most popular adventures this season"}
              </p>
            </div>
          </div>

          {filteredDestinations.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">
                  {searchQuery 
                    ? "No destinations found. Try a different search term."
                    : "No destinations available yet."}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDestinations.map((destination) => (
                <Card 
                  key={destination.id} 
                  className="overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer group"
                  onClick={() => handleViewDetails(destination.id)}
                >
                  <div className="relative h-48 overflow-hidden">
                    <img 
                      src={destination.image_url || "/placeholder.svg"} 
                      alt={destination.title} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                    />
                    {destination.featured && (
                      <Badge className="absolute top-3 left-3 bg-safari-gold text-safari-brown">Featured</Badge>
                    )}
                  </div>
                  <CardContent className="p-5">
                    <div className="flex items-center gap-1 text-sm text-muted-foreground mb-2">
                      <MapPin className="w-4 h-4" />
                      <span>{destination.location}</span>
                    </div>
                    <h3 className="text-xl font-bold text-card-foreground mb-3">{destination.title}</h3>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{destination.days} days</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-safari-gold text-safari-gold" />
                        <span>{destination.rating}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm text-muted-foreground">From </span>
                        <span className="text-2xl font-bold text-primary">${destination.price}</span>
                      </div>
                      <Button size="sm">View Details</Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Why Choose Us */}
        <section id="about" className="mb-16 bg-muted rounded-2xl p-8">
          <h2 className="text-3xl font-bold text-foreground mb-8 text-center">Why Book With Us</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="w-8 h-8 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">Best Price Guarantee</h3>
              <p className="text-muted-foreground">We match any lower price you find elsewhere</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">Expert Local Guides</h3>
              <p className="text-muted-foreground">Experienced guides who know the land</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-8 h-8 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">Flexible Booking</h3>
              <p className="text-muted-foreground">Free cancellation up to 30 days before</p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer id="contact" className="bg-secondary text-secondary-foreground py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <MapPin className="w-5 h-5 text-primary" />
                <span className="text-lg font-bold">Safari Adventures</span>
              </div>
              <p className="text-sm text-secondary-foreground/80">
                Your trusted partner for unforgettable African safari experiences.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="text-secondary-foreground/80 hover:text-primary transition-colors">About Us</a></li>
                <li><a href="#destinations" className="text-secondary-foreground/80 hover:text-primary transition-colors">Our Tours</a></li>
                <li><a href="#" className="text-secondary-foreground/80 hover:text-primary transition-colors">Destinations</a></li>
                <li><a href="#" className="text-secondary-foreground/80 hover:text-primary transition-colors">Travel Guide</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Support</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="text-secondary-foreground/80 hover:text-primary transition-colors">Contact Us</a></li>
                <li><a href="#" className="text-secondary-foreground/80 hover:text-primary transition-colors">FAQs</a></li>
                <li><a href="#" className="text-secondary-foreground/80 hover:text-primary transition-colors">Booking Policy</a></li>
                <li><a href="#" className="text-secondary-foreground/80 hover:text-primary transition-colors">Privacy Policy</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Newsletter</h4>
              <p className="text-sm text-secondary-foreground/80 mb-4">Get safari tips and exclusive deals</p>
              <div className="flex gap-2">
                <Input placeholder="Your email" className="bg-background/10 border-background/20" />
                <Button size="sm">Subscribe</Button>
              </div>
            </div>
          </div>
          <div className="border-t border-secondary-foreground/20 mt-8 pt-8 text-center text-sm text-secondary-foreground/60">
            © 2024 Safari Adventures. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
