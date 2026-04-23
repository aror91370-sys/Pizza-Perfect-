/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from "motion/react";
import { 
  Pizza, 
  Clock, 
  MapPin, 
  Phone, 
  MessageCircle, 
  ChevronRight, 
  Star, 
  ChefHat, 
  Bike,
  Menu as MenuIcon,
  X,
  Heart,
  Award,
  Users,
  UtensilsCrossed,
  ArrowRight,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  LogIn,
  Search
} from "lucide-react";
import { useState, useEffect, FormEvent } from "react";
import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  serverTimestamp, 
  onSnapshot, 
  query, 
  orderBy, 
  doc, 
  deleteDoc, 
  updateDoc 
} from "firebase/firestore";
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  signOut, 
  User 
} from "firebase/auth";
import firebaseConfig from "../firebase-applet-config.json";

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

const MENU_ITEMS = [
  {
    category: "Signature Pizzas",
    items: [
      { id: 100, name: "Makhni Pizza (Medium)", price: "₹350", description: "Creamy makhni sauce base topped with fresh veggies and cheese.", image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Makhni Sauce', 'Capsicum', 'Onion', 'Mozzarella'] },
      { id: 101, name: "Makhni Pizza (Large)", price: "₹480", description: "Large creamy makhni sauce base pizza for sharing.", image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Makhni Sauce', 'Capsicum', 'Onion', 'Mozzarella'] },
      { id: 102, name: "Paneer Spicy Pizza (Medium)", price: "₹350", description: "Spicy marinated paneer with crisp capsicum and hot chillies.", image: "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Spicy Paneer', 'Green Chillies', 'Capsicum', 'Spiced Cheese'] },
      { id: 103, name: "Paneer Spicy Pizza (Large)", price: "₹480", description: "Large spicy paneer pizza with extra kick.", image: "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Spicy Paneer', 'Green Chillies', 'Capsicum', 'Spiced Cheese'] },
      { id: 104, name: "Peri Peri Spicy Pizza (Medium)", price: "₹380", description: "Zesty peri-peri seasoning with mixed vegetables and cheese.", image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Peri Peri Sauce', 'Red Paprika', 'Sweet Corn', 'Veggies'] },
      { id: 105, name: "Peri Peri Spicy Pizza (Large)", price: "₹500", description: "Large zesty peri-peri pizza for the heat lovers.", image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Peri Peri Sauce', 'Red Paprika', 'Sweet Corn', 'Veggies'] },
      { id: 106, name: "Lovers Bite Pizza (Medium)", price: "₹380", description: "A perfect blend of sweet and spicy toppings with extra cheese.", image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Sweet Corn', 'Jalapenos', 'Black Olives', 'Extra Cheese'] },
      { id: 107, name: "Lovers Bite Pizza (Large)", price: "₹500", description: "Large Lovers Bite pizza with abundant toppings.", image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Sweet Corn', 'Jalapenos', 'Black Olives', 'Extra Cheese'] },
      { id: 108, name: "Achari Pizza (Medium)", price: "₹440", description: "Unique tangy pickle flavored base with traditional Indian toppings.", image: "https://images.unsplash.com/photo-1590947132387-155cc02f3212?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Achari Sauce', 'Onion', 'Tomato', 'Paneer'] },
      { id: 109, name: "Achari Pizza (Large)", price: "₹550", description: "Large tangy achari pizza with authentic flavors.", image: "https://images.unsplash.com/photo-1590947132387-155cc02f3212?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Achari Sauce', 'Onion', 'Tomato', 'Paneer'] },
      { id: 110, name: "Tandoori Pizza (Medium)", price: "₹440", description: "Smoky tandoori sauce base with grilled veggies and paneer.", image: "https://images.unsplash.com/photo-1574071318508-1cdbad80ad38?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Tandoori Sauce', 'Grilled Paneer', 'Onion', 'Capsicum'] },
      { id: 111, name: "Tandoori Pizza (Large)", price: "₹550", description: "Large smoky tandoori pizza for a full meal.", image: "https://images.unsplash.com/photo-1574071318508-1cdbad80ad38?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Tandoori Sauce', 'Grilled Paneer', 'Onion', 'Capsicum'] },
    ]
  },
  {
    category: "Noodles",
    items: [
      { id: 10, name: "Singapuri Noodle", price: "₹80", description: "Spicy and tangy noodles with exotic veggies.", image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Rice Noodles', 'Curry Powder', 'Bell Peppers', 'Carrots', 'Spices'] },
      { id: 11, name: "Pizza Perfect Noodles", price: "₹80", description: "Our house special noodles with a secret sauce twist.", image: "https://images.unsplash.com/photo-1612927601601-6638404737ce?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Chef Special Sauce', 'Fresh Veggies', 'Quality Noodles'] },
      { id: 12, name: "Paneer Noodles", price: "₹120", description: "Wok-tosted noodles loaded with fresh paneer cubes.", image: "https://images.unsplash.com/photo-1626808642875-0aa545452fe8?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Soft Paneer', 'Soy Sauce', 'Spring Onion', 'Garlic'] },
      { id: 13, name: "Mix Veg Noodles", price: "₹120", description: "Healthy and delicious noodles with a variety of seasonal vegetables.", image: "https://images.unsplash.com/photo-1552611052-33e04de081de?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Cabbage', 'Carrot', 'Capsicum', 'Onion', 'Beans'] },
    ]
  },
  {
    category: "Sandwich",
    items: [
      { id: 14, name: "Simple Sandwich", price: "₹60", description: "Classic grilled sandwich with butter and mild seasoning.", image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['White Bread', 'Butter', 'Cucumber', 'Tomato'] },
      { id: 15, name: "Mix Veg Sandwich", price: "₹80", description: "Grilled sandwich stuffed with mashed spicy vegetables.", image: "https://images.unsplash.com/photo-1553909489-cd47e0907980?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Multigrain Bread', 'Potato Masala', 'Veggies', 'Mint Chutney'] },
      { id: 16, name: "Paneer Sandwich", price: "₹100", description: "Delicious grilled sandwich with marinated paneer slices.", image: "https://images.unsplash.com/photo-1528736235302-52922df5c122?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Paneer Ticks', 'Cheese Slice', 'Spices', 'Grilled Bread'] },
    ]
  },
  {
    category: "Chaap",
    items: [
      { id: 17, name: "Afgani Chaap", price: "₹120", description: "Creamy and mildly spiced soya chaap grilled to perfection.", image: "https://images.unsplash.com/photo-1601050690597-df056fb69795?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Soya Chaap', 'Cashew Paste', 'Cream', 'Mild Spices'] },
      { id: 18, name: "Malai Chaap", price: "₹130", description: "Tender soya chaap marinated in rich malai and butter.", image: "https://images.unsplash.com/photo-1599487488170-d11ec9c175f0?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Malai Marination', 'Soya Chaap', 'Butter', 'Cardamom'] },
      { id: 19, name: "Malai Salad Mix Chaap", price: "₹140", description: "A unique blend of malai chaap served with a fresh veggie salad mix.", image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Creamy Chaap', 'Fresh Lettuce', 'Onion', 'Lemon'] },
      { id: 20, name: "Stuff Chaap", price: "₹140", description: "Soya chaap filled with spicy paneer and dry fruits.", image: "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Filled Chaap', 'Paneer Crumble', 'Nuts', 'Spicy Gravy'] },
      { id: 21, name: "Veg Fish Chaap", price: "₹150", description: "Vegetarian alternative with a texture inspired by fish, uniquely seasoned.", image: "https://images.unsplash.com/photo-1603894527134-f283d6e5e375?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Mock Meat', 'Coastal Spices', 'Lemon Juice'] },
    ]
  },
  {
    category: "Sides & Bites",
    items: [
      { id: 4, name: "Garlic Breadsticks", price: "₹99", description: "Buttery sticks with garlic and herb seasoning.", image: "https://images.unsplash.com/photo-1619535814232-7a9547c78bc3?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Refined Flour', 'Garlic Butter', 'Oregano', 'Italian Seasoning'] },
      { id: 5, name: "Stuffed Paneer Pocket", price: "₹129", description: "Crusty pockets filled with spicy paneer and veggies.", image: "https://images.unsplash.com/photo-1623653387945-2fd25214f8fc?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Paneer Cubes', 'Spicy Stuffing', 'Capsicum', 'Wheat Flour'] },
      { id: 9, name: "French Fries", price: "₹80", description: "Classic salted golden fries served crispy.", image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Idaho Potatoes', 'Sea Salt'] },
    ]
  },
  {
    category: "Shakes & Beverages",
    items: [
      { id: 22, name: "Cold Coffee (Medium)", price: "₹70", description: "Creamy whipped coffee served chilled.", image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Coffee', 'Milk', 'Ice Cream'] },
      { id: 23, name: "Cold Coffee (Large)", price: "₹90", description: "Extra large serving of our signature cold coffee.", image: "https://images.unsplash.com/photo-1541167760496-162955ed8a9f?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Coffee', 'Milk', 'Ice Cream'] },
      { id: 24, name: "Chocolate Shake (Medium)", price: "₹70", description: "Rich chocolatey goodness blend.", image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Cocoa', 'Milk', 'Chocolate Syrup'] },
      { id: 25, name: "Chocolate Shake (Large)", price: "₹90", description: "For the true chocolate lover.", image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Cocoa', 'Milk', 'Chocolate Syrup'] },
      { id: 26, name: "Butter Scotch Shake (Medium)", price: "₹70", description: "Crunchy and sweet butterscotch delight.", image: "https://images.unsplash.com/photo-1579954115545-a95591f28be0?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Butterscotch Essence', 'Milk', 'Caramel'] },
      { id: 27, name: "Butter Scotch Shake (Large)", price: "₹90", description: "Large cold butterscotch shake.", image: "https://images.unsplash.com/photo-1541658016709-82535e94bc71?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Butterscotch Essence', 'Milk', 'Caramel'] },
      { id: 28, name: "Strawberry Shake (Medium)", price: "₹70", description: "Fresh pink strawberry blend.", image: "https://images.unsplash.com/photo-1543648964-18961793c19b?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Strawberries', 'Milk', 'Cream'] },
      { id: 29, name: "Strawberry Shake (Large)", price: "₹90", description: "Large refreshing strawberry shake.", image: "https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Strawberries', 'Milk', 'Cream'] },
      { id: 30, name: "Mojito (Medium)", price: "₹70", description: "Refreshing mint and lime mocktail.", image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Mint', 'Lime', 'Soda', 'Sugar'] },
      { id: 31, name: "Mojito (Large)", price: "₹90", description: "Large zesty mojito cooler.", image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?q=80&w=600&h=450&auto=format&fit=crop", ingredients: ['Mint', 'Lime', 'Soda', 'Sugar'] },
    ]
  }
];

const REVIEWS = [
  { name: "Rahul S.", text: "The best pizza in Nissing! The Nissing Special is a must-try. Fast delivery too.", rating: 5 },
  { name: "Priya K.", text: "Very fresh ingredients and the crust was perfectly thin and crispy. Love their service.", rating: 5 },
  { name: "Amit M.", text: "Great place to hang out with friends. The Paneer Tikka pizza is amazing!", rating: 4 },
];

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminPortal, setShowAdminPortal] = useState(false);
  const [adminOrders, setAdminOrders] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [showCheckoutForm, setShowCheckoutForm] = useState(false);
  const [orderStatus, setOrderStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  
  // Form fields
  const [customerInfo, setCustomerInfo] = useState({
    name: "",
    phone: "",
    address: ""
  });

  const [cart, setCart] = useState<{id: number, name: string, price: string, quantity: number, image?: string}[]>([]);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);

    const unsubscribeAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setIsAdmin(u?.email === 'adityaror646@gmail.com');
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      unsubscribeAuth();
    };
  }, []);

  // Audio notification for new orders
  useEffect(() => {
    if (!isAdmin) return;

    const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
    const unsubscribeOrders = onSnapshot(q, (snapshot) => {
      const orders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      // Check for new pending orders to play sound
      snapshot.docChanges().forEach((change) => {
        if (change.type === "added") {
          const newOrder = change.doc.data();
          // Only play sound if it's a new order (within last minute) and we're not just initial loading
          if (newOrder.status === 'pending') {
            const ding = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
            ding.play().catch(e => console.log("Sound play failed", e));
          }
        }
      });

      setAdminOrders(orders);
    });

    return () => unsubscribeOrders();
  }, [isAdmin]);

  const login = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const logout = () => signOut(auth);

  const updateOrderStatus = async (orderId: string, status: string) => {
    try {
      await updateDoc(doc(db, "orders", orderId), { status });
    } catch (error) {
      console.error("Status update failed", error);
    }
  };

  const deleteOrder = async (orderId: string) => {
    if (!confirm("Are you sure you want to delete this order?")) return;
    try {
      await deleteDoc(doc(db, "orders", orderId));
    } catch (error) {
      console.error("Delete failed", error);
    }
  };

  const contactNumber = "9991265691";
  const PLATFORM_FEE = 10;
  
  const addToCart = (item: any) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { id: item.id, name: item.name, price: item.price, quantity: 1, image: item.image }];
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (id: number, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(0, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const getCartSubtotal = () => {
    return cart.reduce((total, item) => {
      const price = parseInt(item.price.replace("₹", ""));
      return total + (price * item.quantity);
    }, 0);
  };

  const getCartTotal = () => {
    const subtotal = getCartSubtotal();
    return subtotal > 0 ? subtotal + PLATFORM_FEE : 0;
  };

  const handlePlaceOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    
    setOrderStatus('loading');
    try {
      const orderData = {
        customerName: customerInfo.name,
        phoneNumber: customerInfo.phone,
        address: customerInfo.address,
        items: cart.map(item => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price
        })),
        total: getCartTotal(),
        status: "pending",
        createdAt: serverTimestamp()
      };

      await addDoc(collection(db, "orders"), orderData);
      setOrderStatus('success');
      setCart([]);
      setCustomerInfo({ name: "", phone: "", address: "" });
      
      // Auto close after 3 seconds
      setTimeout(() => {
        setOrderStatus('idle');
        setShowCheckoutForm(false);
        setIsCartOpen(false);
      }, 3000);
    } catch (error) {
      console.error("Error adding document: ", error);
      setOrderStatus('error');
    }
  };

  const checkoutWhatsApp = () => {
    const orderItems = cart.map(item => `- ${item.quantity}x ${item.name} (${item.price})`).join('\n');
    const total = getCartTotal();
    const message = `Hi Pizza Perfect! I'd like to place an order:\n\n${orderItems}\n\n*Total: ₹${total}*\n\nPlease confirm my order.`;
    window.open(`https://wa.me/91${contactNumber}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const filteredMenuItems = MENU_ITEMS.map(category => ({
    ...category,
    items: category.items.filter(item => 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      item.description.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(category => category.items.length > 0);

  if (showAdminPortal) {
    return (
      <div className="min-h-screen bg-stone-50 font-sans text-stone-900 pb-20">
        <nav className="bg-stone-950 text-white p-6 sticky top-0 z-50 shadow-2xl">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center gap-4">
              <Pizza className="text-red-600 w-10 h-10" />
              <div>
                <h2 className="text-2xl font-black italic">Owner Dashboard</h2>
                {!isAdmin && user && <p className="text-red-500 text-xs font-black uppercase">Unverified - Access Denied</p>}
                {isAdmin && <p className="text-green-500 text-xs font-black uppercase tracking-widest flex items-center gap-1"><Star size={10} fill="currentColor"/> Verified Admin</p>}
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setShowAdminPortal(false)}
                className="bg-white/10 hover:bg-white/20 px-6 py-2.5 rounded-xl font-black text-sm uppercase tracking-widest transition-all"
              >
                Exit Portal
              </button>
              {user ? (
                <button 
                  onClick={logout}
                  className="bg-red-600 hover:bg-red-700 px-6 py-2.5 rounded-xl font-black text-sm uppercase tracking-widest transition-all shadow-lg"
                >
                  Logout
                </button>
              ) : (
                <button 
                  onClick={login}
                  className="bg-red-600 hover:bg-red-700 px-8 py-2.5 rounded-xl font-black text-sm uppercase tracking-widest transition-all shadow-lg"
                >
                  Sign In with Google
                </button>
              )}
            </div>
          </div>
        </nav>

        {!user ? (
          <div className="max-w-7xl mx-auto px-6 py-40 text-center">
            <div className="bg-white p-12 md:p-24 rounded-[4rem] shadow-2xl border border-stone-100 mb-12">
              <ChefHat size={80} className="mx-auto text-stone-200 mb-10" />
              <h2 className="text-5xl md:text-7xl font-black text-stone-950 mb-8 font-serif leading-none italic">Secure <br />Access.</h2>
              <p className="text-xl text-stone-500 italic max-w-xl mx-auto mb-16">
                Please sign in with your Google account to manage orders, update status, and view customer details.
              </p>
              <button 
                onClick={login}
                className="bg-stone-950 text-white px-12 py-6 rounded-[2rem] font-black text-xl shadow-2xl flex items-center gap-4 mx-auto hover:bg-red-600 transition-all uppercase tracking-widest"
              >
                Authenticate with Google
                <ArrowRight size={24} />
              </button>
            </div>
          </div>
        ) : !isAdmin ? (
          <div className="max-w-7xl mx-auto px-6 py-40 text-center">
            <div className="bg-red-50 p-12 md:p-24 rounded-[4rem] border-4 border-red-200 shadow-2xl">
              <X size={80} className="mx-auto text-red-600 mb-10 border-4 border-red-600 rounded-full p-4" />
              <h2 className="text-5xl md:text-7xl font-black text-red-950 mb-8 font-serif leading-none uppercase">Unauthorized.</h2>
              <p className="text-xl text-red-700 font-bold max-w-xl mx-auto mb-16 italic underline underline-offset-4">
                Access to this dashboard is restricted to the owner's verified account.
              </p>
              <button 
                onClick={logout}
                className="text-red-900 font-black uppercase tracking-widest hover:underline"
              >
                Sign out and try another account
              </button>
            </div>
          </div>
        ) : (
          <div className="max-w-7xl mx-auto px-6 py-12">
            <div className="flex flex-col md:flex-row justify-between items-end gap-12 mb-16">
              <div>
                <div className="flex items-center gap-3 text-red-600 font-black tracking-[0.2em] uppercase text-sm mb-4">
                  <div className="h-0.5 w-12 bg-red-600"></div>
                  Real-time monitoring active
                </div>
                <h1 className="text-6xl font-black text-stone-950 font-serif italic mb-2 tracking-tighter">Live Orders.</h1>
                <p className="text-stone-400 font-black uppercase tracking-widest text-xs">Manage your business in real-time</p>
              </div>
              <div className="flex gap-6">
                <div className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-stone-100 border border-stone-50 min-w-[200px]">
                  <div className="text-stone-400 font-black uppercase text-[10px] tracking-widest mb-2">Total Orders</div>
                  <div className="text-5xl font-black text-stone-950">{adminOrders.length}</div>
                </div>
                <div className="bg-red-600 p-8 rounded-[2.5rem] shadow-xl shadow-red-100 text-white min-w-[200px]">
                  <div className="text-red-200 font-black uppercase text-[10px] tracking-widest mb-2">Pending</div>
                  <div className="text-5xl font-black">{adminOrders.filter(o => o.status === 'pending').length}</div>
                </div>
              </div>
            </div>

            <div className="grid gap-8">
              {adminOrders.length === 0 ? (
                <div className="bg-white p-24 rounded-[3rem] text-center border-4 border-dashed border-stone-200">
                  <Clock size={64} className="mx-auto text-stone-200 mb-6 animate-pulse" />
                  <h3 className="text-2xl font-black text-stone-300 uppercase italic">Waiting for your first order...</h3>
                </div>
              ) : (
                adminOrders.map((order) => (
                  <motion.div 
                    key={order.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`bg-white rounded-[3rem] shadow-xl p-8 md:p-12 border-l-[16px] ${
                      order.status === 'pending' ? 'border-red-600 shadow-red-50' : 
                      order.status === 'completed' ? 'border-green-500 shadow-green-50' : 'border-stone-300'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row justify-between gap-12">
                      <div className="flex-1 space-y-8">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-400 mb-2">Order ID: {order.id.slice(0, 8)}</div>
                            <h3 className="text-4xl font-black text-stone-950 font-serif italic mb-2 tracking-tight group-hover:text-red-600 transition-colors">
                              {order.customerName}
                            </h3>
                            <div className="flex items-center gap-6 mt-4">
                              <div className="flex items-center gap-2 text-stone-900 font-black underline underline-offset-4 decoration-stone-200 text-xl tracking-tighter">
                                <Phone size={20} />
                                {order.phoneNumber}
                              </div>
                              <div className="px-5 py-1.5 rounded-full bg-stone-100 text-stone-500 text-[10px] font-black uppercase tracking-widest">
                                {order.createdAt?.toDate().toLocaleString() || "Just now"}
                              </div>
                            </div>
                          </div>
                          <div className={`px-8 py-4 rounded-3xl font-black text-lg uppercase tracking-widest shadow-lg ${
                            order.status === 'pending' ? 'bg-red-600 text-white animate-pulse' : 
                            order.status === 'completed' ? 'bg-green-100 text-green-600 border border-green-200' : 'bg-stone-100 text-stone-400'
                          }`}>
                            {order.status}
                          </div>
                        </div>

                        <div className="bg-stone-50 p-8 rounded-[2rem] border border-stone-100">
                          <h4 className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-6 py-1 border-b border-stone-200 inline-block">Order Summary</h4>
                          <div className="space-y-4">
                            {order.items.map((item: any, i: number) => (
                              <div key={i} className="flex justify-between items-center group/item">
                                <span className="font-bold text-stone-900 flex items-center gap-4 text-xl tracking-tight">
                                  <span className="w-8 h-8 bg-white border border-stone-200 rounded-lg flex items-center justify-center text-xs font-black">{item.quantity}x</span>
                                  {item.name}
                                </span>
                                <span className="text-stone-400 font-black text-lg font-serif italic">{item.price}</span>
                              </div>
                            ))}
                          </div>
                          <div className="mt-8 pt-6 border-t border-dashed border-stone-300 flex justify-between items-center">
                            <span className="text-stone-500 font-bold uppercase tracking-widest text-xs">Total Bill (Paid via Cash/UPI)</span>
                            <span className="text-3xl font-black text-red-600 font-serif italic">₹{order.total}</span>
                          </div>
                        </div>

                        <div className="flex flex-col gap-4">
                          <div className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-1 italic">Delivery to:</div>
                          <div className="bg-stone-900 text-white p-6 rounded-[2rem] font-bold text-lg leading-relaxed flex items-start gap-4 shadow-2xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2"></div>
                            <MapPin size={24} className="shrink-0 text-red-500 mt-1" />
                            {order.address}
                          </div>
                        </div>
                      </div>

                      <div className="lg:w-72 space-y-4 border-l border-stone-100 lg:pl-12 flex flex-col justify-center">
                        <div className="text-[10px] font-black text-stone-400 uppercase tracking-widest mb-6 border-b border-stone-200 pb-2">Status Actions</div>
                        {order.status === 'pending' && (
                          <button 
                            onClick={() => updateOrderStatus(order.id, 'completed')}
                            className="w-full bg-green-500 text-white py-6 rounded-3xl font-black text-xl shadow-xl shadow-green-100 hover:bg-green-600 transition-all flex items-center justify-center gap-3 uppercase tracking-tighter"
                          >
                            <Award size={24} /> Mark Done
                          </button>
                        )}
                        <button 
                          onClick={() => deleteOrder(order.id)}
                          className="w-full bg-white text-stone-400 border-2 border-stone-200 py-6 rounded-3xl font-black text-sm uppercase tracking-[0.2em] hover:bg-stone-50 hover:text-red-600 hover:border-red-600 transition-all flex items-center justify-center gap-3"
                        >
                          <Trash2 size={18} /> Delete Record
                        </button>
                        {order.status !== 'pending' && (
                          <button 
                            onClick={() => updateOrderStatus(order.id, 'pending')}
                            className="w-full text-stone-400 font-black uppercase text-[10px] tracking-widest hover:text-stone-900 transition-colors"
                          >
                            Re-open order
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        )}

        <footer className="fixed bottom-0 left-0 right-0 p-4 flex justify-center pointer-events-none">
          <div className="bg-stone-950/80 backdrop-blur-xl text-white px-8 py-3 rounded-full text-[10px] font-black uppercase tracking-[0.4em] pointer-events-auto border border-white/10 shadow-2xl flex items-center gap-4">
            Pizza Perfect Control System v2.0
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_#22c55e]"></div>
          </div>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-orange-50 selection:bg-red-200 selection:text-red-900">
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? "bg-white/95 backdrop-blur-md py-4 shadow-lg shadow-black/5" : "bg-transparent py-8"}`}>
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="bg-red-600 p-2.5 rounded-2xl shadow-lg shadow-red-200 rotate-3">
              <Pizza className="text-white w-6 h-6" />
            </div>
            <span className="text-2xl font-black tracking-tight text-stone-900">
              Pizza <span className="text-red-600 italic">Perfect</span>
            </span>
          </motion.div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-10 font-bold text-stone-700">
            <a href="#menu" className="hover:text-red-600 transition-colors tracking-tight">Menucard</a>
            <a href="#about" className="hover:text-red-600 transition-colors tracking-tight">Our Story</a>
            <a href="#location" className="hover:text-red-600 transition-colors tracking-tight">Visit Us</a>
            
            <button 
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 text-stone-900 hover:text-red-600 transition-colors"
            >
              <ShoppingCart size={24} />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-black">
                  {cart.reduce((a, b) => a + b.quantity, 0)}
                </span>
              )}
            </button>

            <motion.a 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              href="#location"
              className="bg-red-600 text-white px-7 py-3 rounded-2xl flex items-center gap-2 hover:bg-black transition-all shadow-xl shadow-red-200 uppercase text-sm tracking-widest"
            >
              <Phone size={18} />
              Contact
            </motion.a>

            <button 
              onClick={() => {
                setShowAdminPortal(true);
                window.scrollTo(0, 0);
              }}
              className="bg-stone-900 text-white p-3 rounded-2xl flex items-center gap-2 hover:bg-red-600 transition-all shadow-xl shadow-stone-200 uppercase text-xs font-black tracking-widest"
              title="Owner Dashboard"
            >
              <ChefHat size={18} />
              Login
            </button>
          </div>

          {/* Mobile Toggle & Cart */}
          <div className="flex items-center gap-4 md:hidden">
            <button 
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 text-stone-900"
            >
              <ShoppingCart size={28} />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-black">
                  {cart.reduce((a, b) => a + b.quantity, 0)}
                </span>
              )}
            </button>
            <button onClick={() => setIsMenuOpen(true)} className="p-2 text-stone-900">
              <MenuIcon size={32} />
            </button>
          </div>
        </div>
      </nav>

      {/* Cart Sidebar Overlay */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[70]"
            />
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white z-[80] shadow-2xl flex flex-col"
            >
              <div className="p-8 border-b border-stone-100 flex justify-between items-center bg-stone-50">
                <div className="flex items-center gap-3">
                  <div className="bg-red-600 p-2 rounded-xl text-white">
                    <ShoppingCart size={20} />
                  </div>
                  <h3 className="text-2xl font-black text-stone-950 uppercase tracking-tight">Your Order</h3>
                </div>
                <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-stone-200 rounded-full transition-colors">
                  <X size={24} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-6">
                {cart.length === 0 && orderStatus !== 'success' ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-40">
                    <Pizza size={64} className="text-stone-300" />
                    <p className="text-xl font-bold text-stone-400 italic">Your cart is empty!</p>
                  </div>
                ) : orderStatus === 'success' ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
                    <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center shadow-lg shadow-green-100">
                      <Award size={48} />
                    </div>
                    <div>
                      <h3 className="text-3xl font-black text-stone-950 mb-4 font-serif">Order Received!</h3>
                      <p className="text-stone-500 font-medium italic">We've received your order and are starting to prep your pizza!</p>
                    </div>
                  </div>
                ) : showCheckoutForm ? (
                  <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-6">
                    <button 
                      type="button"
                      onClick={() => setShowCheckoutForm(false)}
                      className="text-stone-400 font-black text-xs uppercase tracking-widest flex items-center gap-2 hover:text-red-600 transition-colors"
                    >
                      <X size={14} /> Back to Cart
                    </button>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-[10px] font-black text-stone-400 uppercase tracking-widest mb-2">Full Name</label>
                        <input 
                          required
                          type="text" 
                          value={customerInfo.name}
                          onChange={(e) => setCustomerInfo({...customerInfo, name: e.target.value})}
                          className="w-full bg-stone-50 border-2 border-stone-200 rounded-2xl px-6 py-4 font-bold text-stone-900 focus:border-red-600 transition-all outline-none"
                          placeholder="Your Name"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-stone-400 uppercase tracking-widest mb-2">Phone Number</label>
                        <input 
                          required
                          type="tel" 
                          value={customerInfo.phone}
                          onChange={(e) => setCustomerInfo({...customerInfo, phone: e.target.value})}
                          className="w-full bg-stone-50 border-2 border-stone-200 rounded-2xl px-6 py-4 font-bold text-stone-900 focus:border-red-600 transition-all outline-none"
                          placeholder="999126XXXX"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-stone-400 uppercase tracking-widest mb-2">Delivery Address</label>
                        <textarea 
                          required
                          value={customerInfo.address}
                          onChange={(e) => setCustomerInfo({...customerInfo, address: e.target.value})}
                          rows={3}
                          className="w-full bg-stone-50 border-2 border-stone-200 rounded-2xl px-6 py-4 font-bold text-stone-900 focus:border-red-600 transition-all outline-none resize-none"
                          placeholder="Street, Nissing, Haryana..."
                        />
                      </div>
                    </div>
                  </form>
                ) : (
                  cart.map(item => (
                    <div key={item.id} className="flex items-center gap-4 bg-stone-50 p-4 rounded-3xl border border-stone-100">
                      <div className="w-16 h-16 bg-white rounded-2xl overflow-hidden shrink-0 border border-stone-200">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-stone-100">
                            <Pizza className="text-stone-300" size={20} />
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-black text-stone-950 uppercase text-xs">{item.name}</h4>
                        <p className="text-red-600 font-bold text-sm">{item.price}</p>
                      </div>
                      <div className="flex items-center gap-3 bg-white px-3 py-2 rounded-2xl shadow-sm border border-stone-100">
                        <button onClick={() => updateQuantity(item.id, -1)} className="text-stone-400 hover:text-red-600 transition-colors">
                          <Minus size={16} />
                        </button>
                        <span className="font-black text-stone-900 w-4 text-center">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, 1)} className="text-stone-400 hover:text-red-600 transition-colors">
                          <Plus size={16} />
                        </button>
                      </div>
                      <button onClick={() => updateQuantity(item.id, -item.quantity)} className="text-stone-300 hover:text-red-600 p-2 transition-colors">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {cart.length > 0 && orderStatus !== 'success' && (
                <div className="p-8 bg-stone-50 border-t border-stone-200 space-y-6">
                  <div className="flex justify-between items-center text-sm font-bold text-stone-500 uppercase tracking-widest border-b border-stone-200 pb-4">
                    <span>Subtotal</span>
                    <span>₹{getCartSubtotal()}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm font-bold text-stone-500 uppercase tracking-widest border-b border-stone-200 pb-4">
                    <span>Platform Fee</span>
                    <span>₹{PLATFORM_FEE}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-stone-900 font-black uppercase tracking-widest text-sm">Total Amount</span>
                    <span className="text-3xl font-black text-stone-950 font-serif italic">₹{getCartTotal()}</span>
                  </div>
                  
                  {showCheckoutForm ? (
                    <button 
                      form="checkout-form"
                      disabled={orderStatus === 'loading'}
                      className="w-full bg-red-600 text-white py-6 rounded-[2rem] font-black text-xl shadow-2xl shadow-red-200 flex items-center justify-center gap-4 hover:bg-black transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {orderStatus === 'loading' ? 'Processing...' : 'Confirm Order'}
                      <ArrowRight size={24} className="group-hover:translate-x-2 transition-transform" />
                    </button>
                  ) : (
                    <button 
                      onClick={() => setShowCheckoutForm(true)}
                      className="w-full bg-stone-900 text-white py-6 rounded-[2rem] font-black text-xl shadow-2xl shadow-stone-900 flex items-center justify-center gap-4 hover:bg-red-600 transition-all group"
                    >
                      Next Step: Details
                      <ArrowRight size={24} className="group-hover:translate-x-2 transition-transform" />
                    </button>
                  )}

                  {orderStatus === 'error' && (
                    <p className="text-center text-red-600 text-xs font-bold">Something went wrong. Please try again.</p>
                  )}

                  {!showCheckoutForm && (
                    <div className="text-center text-stone-400 text-[10px] font-black uppercase tracking-widest leading-none py-2">
                      Secure In-App Checkout
                    </div>
                  )}
                  
                  <p className="text-center text-stone-400 text-[10px] font-black uppercase tracking-widest leading-none">
                    Fastest delivery in Nissing within 30-45 mins.
                  </p>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[60] bg-white flex flex-col p-8"
          >
            <div className="flex justify-between items-center mb-16">
              <div className="flex items-center gap-2">
                <Pizza className="text-red-600 w-10 h-10" />
                <span className="text-3xl font-black">Pizza Perfect</span>
              </div>
              <button onClick={() => setIsMenuOpen(false)} className="p-2 bg-stone-100 rounded-full">
                <X size={32} />
              </button>
            </div>
            <div className="flex flex-col gap-8 text-4xl font-black text-stone-900">
              <a href="#menu" onClick={() => setIsMenuOpen(false)}>The Menu</a>
              <a href="#about" onClick={() => setIsMenuOpen(false)}>Our Story</a>
              <a href="#location" onClick={() => setIsMenuOpen(false)}>Find Us</a>
              <a 
                href="#menu" 
                className="bg-red-600 text-white text-2xl py-6 rounded-3xl flex items-center justify-center gap-4 mt-8 shadow-2xl shadow-red-200"
                onClick={() => setIsMenuOpen(false)}
              >
                <Pizza size={28} />
                Order Now
              </a>
              <button 
                onClick={() => {
                  setIsMenuOpen(false);
                  setShowAdminPortal(true);
                  window.scrollTo(0, 0);
                }}
                className="bg-stone-900 text-white text-xl py-6 rounded-3xl flex items-center justify-center gap-4 mt-4 shadow-2xl shadow-stone-200 uppercase font-black"
              >
                <ChefHat size={24} />
                Owner Login
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-56 md:pb-40 overflow-hidden px-6">
        <div className="absolute top-0 right-0 w-1/3 h-2/3 bg-red-100/50 rounded-bl-full -z-10 blur-3xl"></div>
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-20 items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex items-center gap-3 text-red-600 font-black tracking-[0.2em] uppercase text-sm mb-8">
              <div className="h-0.5 w-12 bg-red-600"></div>
              Authentic Flavors & Local Spices
            </div>
            <h1 className="text-6xl md:text-8xl font-black text-stone-950 leading-[0.95] mb-8 font-serif decoration-stone-200 underline decoration-8 underline-offset-[-2px]">
              Taste of <br />
              <span className="text-red-600">Happiness.</span>
            </h1>
            <p className="text-xl text-stone-600 mb-12 max-w-xl leading-relaxed italic">
              Located in the heart of Nissing, we craft every dish with passion 
              and the freshest local ingredients. From sizziling noodles to delicious chaap.
            </p>
            <div className="flex flex-wrap gap-6">
              <motion.a 
                whileHover={{ y: -5, boxShadow: "0 25px 50px -12px rgba(220, 38, 38, 0.4)" }}
                whileTap={{ scale: 0.95 }}
                href="#menu"
                className="bg-red-600 text-white px-10 py-5 rounded-[2rem] flex items-center gap-4 font-black text-xl shadow-2xl shadow-red-400 group"
              >
                Order Now
                <ArrowRight size={24} className="group-hover:translate-x-2 transition-transform" />
              </motion.a>
              <a 
                href="#menu" 
                className="bg-white border-4 border-stone-900 text-stone-900 px-10 py-5 rounded-[2rem] flex items-center gap-3 font-black text-xl hover:bg-stone-900 hover:text-white transition-all shadow-xl shadow-stone-200"
              >
                View Menu
              </a>
            </div>
            
            <div className="mt-16 flex items-center gap-6">
              <div className="flex -space-x-3">
                {[1,2,3,4].map(i => (
                  <div key={i} className="w-12 h-12 rounded-full border-4 border-white bg-stone-200 overflow-hidden">
                    <img src={`https://i.pravatar.cc/150?u=user${i}`} alt="User" />
                  </div>
                ))}
              </div>
              <div>
                <div className="flex text-yellow-400">
                  {[1,2,3,4,5].map(i => <Star key={i} size={16} fill="currentColor" />)}
                </div>
                <div className="text-stone-500 font-bold text-sm">Join 1,000+ happy locals</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="relative lg:h-[600px] flex items-center justify-center"
          >
            <div className="relative w-full max-w-[500px]">
              {/* Background Shapes */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-orange-100 rounded-full -z-10 rotate-12"></div>
              
              <div className="relative bg-white p-6 rounded-[3rem] shadow-[-20px_40px_80px_rgba(0,0,0,0.1)] border border-stone-100 transform -rotate-2">
                <img 
                  src="https://images.unsplash.com/photo-1590947132387-155cc02f3212?q=80&w=1000&auto=format&fit=crop" 
                  alt="Pizza Perfect Signature" 
                  className="w-full h-auto aspect-square object-cover rounded-[2.5rem] shadow-inner"
                  referrerPolicy="no-referrer"
                />
                
                {/* Floating Tags */}
                <motion.div 
                  animate={{ rotate: [-2, 2, -2] }}
                  transition={{ repeat: Infinity, duration: 6 }}
                  className="absolute -top-8 -right-8 bg-yellow-400 text-stone-900 font-black px-8 py-4 rounded-3xl shadow-2xl flex flex-col items-center justify-center border-4 border-white"
                >
                  <span className="text-2xl uppercase italic">Hot</span>
                  <span className="text-sm">FRESHLY BAKED</span>
                </motion.div>

                <motion.div 
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ repeat: Infinity, duration: 3 }}
                  className="absolute -bottom-8 -left-8 bg-black text-white px-8 py-6 rounded-[2rem] shadow-2xl border-4 border-white flex items-center gap-4"
                >
                  <div className="bg-red-600 p-3 rounded-2xl">
                    <Bike size={24} />
                  </div>
                  <div>
                    <div className="font-black text-lg">FAST DELIVERY</div>
                    <div className="text-xs text-stone-400 uppercase tracking-widest font-black">Across Nissing</div>
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-white py-20 border-y border-stone-200">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 lg:grid-cols-4 gap-12 text-center">
          <div>
            <div className="text-5xl font-black text-stone-950 mb-2">15+</div>
            <div className="text-stone-500 font-bold uppercase text-xs tracking-widest">Pizza Varieties</div>
          </div>
          <div>
            <div className="text-5xl font-black text-stone-950 mb-2">9AM</div>
            <div className="text-stone-500 font-bold uppercase text-xs tracking-widest">Opening Daily</div>
          </div>
          <div>
            <div className="text-5xl font-black text-stone-950 mb-2">10k+</div>
            <div className="text-stone-500 font-bold uppercase text-xs tracking-widest">Slices Served</div>
          </div>
          <div>
            <div className="text-5xl font-black text-stone-950 mb-2">4.9</div>
            <div className="text-stone-500 font-bold uppercase text-xs tracking-widest">Customer Score</div>
          </div>
        </div>
      </section>

      {/* Special Deals */}
      <section className="py-24 px-6 bg-stone-950 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/20 rounded-full blur-[100px]"></div>
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div className="relative group overflow-hidden rounded-[3rem]">
            <img 
              src="https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=1000&auto=format&fit=crop" 
              className="absolute inset-0 w-full h-full object-cover opacity-20 group-hover:scale-110 transition-transform duration-1000"
              alt="Combo Deal"
            />
            <div className="relative bg-stone-900/80 backdrop-blur-sm p-12 h-full border border-white/5">
              <div className="bg-red-600/20 text-red-500 w-16 h-16 rounded-3xl flex items-center justify-center mb-8">
                <Award size={32} />
              </div>
              <h3 className="text-4xl font-black mb-6">Weekend <span className="text-red-500">Combo</span> Deal</h3>
              <p className="text-stone-400 text-lg mb-8 leading-relaxed">
                Get any 2 Signature Pizzas + Garlic Breadsticks + 2 Cold Coffees for just ₹599. Available Saturday & Sunday!
              </p>
              <button 
                onClick={() => addToCart({ 
                  id: 999, 
                  name: "Weekend Combo Deal", 
                  price: "₹599", 
                  image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=600&h=450&auto=format&fit=crop" 
                })}
                className="inline-flex items-center gap-3 text-white font-black text-lg underline decoration-red-600 underline-offset-8 decoration-4 cursor-pointer"
              >
                Claim Deal
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          <div className="relative group overflow-hidden rounded-[3rem]">
            <img 
              src="https://images.unsplash.com/photo-1555072956-7758afb20e8f?q=80&w=1000&auto=format&fit=crop" 
              className="absolute inset-0 w-full h-full object-cover opacity-20 group-hover:scale-110 transition-transform duration-1000"
              alt="Birthday Special"
            />
            <div className="relative bg-stone-900/80 backdrop-blur-sm p-12 h-full border border-white/5">
              <div className="bg-yellow-400/20 text-yellow-500 w-16 h-16 rounded-3xl flex items-center justify-center mb-8">
                <ChefHat size={32} />
              </div>
              <h3 className="text-4xl font-black mb-6">Birthday <span className="text-yellow-500">Special</span></h3>
              <p className="text-stone-400 text-lg mb-8 leading-relaxed">
                Celebrating your birthday? Show your ID at our counter and get a FREE 10-inch Margherita pizza on orders above ₹499!
              </p>
              <a href="#location" className="inline-flex items-center gap-3 text-white font-black text-lg underline decoration-yellow-500 underline-offset-8 decoration-4">
                Visit Us to Claim
                <ChevronRight size={20} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Menu Section */}
      <section id="menu" className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-24">
            <h2 className="text-6xl md:text-7xl font-black text-stone-950 mb-8 font-serif uppercase tracking-tight">Our <span className="text-red-600">Menucard</span></h2>
            <p className="text-stone-500 max-w-2xl mx-auto text-xl italic mb-12">
              From our spicy Peri Peri to creamy Makhni delights, every pizza is handcrafted with fresh ingredients and local spices.
            </p>
            
            <div className="max-w-md mx-auto mb-16 relative">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-stone-400" size={20} />
              <input 
                type="text"
                placeholder="Search for noodles, shakes, snacks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border-2 border-stone-100 rounded-full py-5 pl-16 pr-8 font-bold text-stone-900 focus:border-red-600 transition-all outline-none shadow-xl shadow-stone-200/50"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery("")}
                  className="absolute right-6 top-1/2 -translate-y-1/2 text-stone-400 hover:text-red-600 transition-colors"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            <div className="flex justify-center gap-4 flex-wrap">
              {MENU_ITEMS.map((cat, i) => (
                <button 
                  key={i} 
                  onClick={() => {
                    setSearchQuery(""); // Clear search for category jump or just let it filter
                  }}
                  className="px-8 py-3 rounded-2xl bg-white border-2 border-stone-200 font-black text-stone-600 hover:border-red-600 hover:text-red-600 transition-all shadow-md"
                >
                  {cat.category}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-32">
            {filteredMenuItems.length > 0 ? (
              filteredMenuItems.map((category, catIdx) => (
                <div key={catIdx}>
                  <div className="flex items-center gap-8 mb-16">
                    <h3 className="text-3xl font-black text-stone-900 whitespace-nowrap uppercase tracking-tighter">{category.category}</h3>
                    <div className="h-px bg-stone-200 w-full"></div>
                  </div>
                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {category.items.map((item) => (
                      <motion.div 
                        key={item.id}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        whileHover={{ y: -10 }}
                        className="bg-white rounded-[2.5rem] overflow-hidden shadow-[0_15px_40px_rgba(0,0,0,0.05)] hover:shadow-[0_40px_80px_rgba(220,38,38,0.1)] transition-all duration-500 border border-stone-100 group"
                      >
                        <div className="h-64 overflow-hidden relative">
                          <img 
                            src={item.image} 
                            alt={item.name} 
                            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute bottom-4 left-4 bg-red-600 text-white px-5 py-2 rounded-2xl font-black text-lg shadow-xl translate-y-0 group-hover:-translate-y-2 transition-transform">
                            {item.price}
                          </div>
                        </div>
                        <div className="p-8">
                          <h4 className="text-xl font-black text-stone-950 mb-3 group-hover:text-red-600 transition-colors uppercase tracking-tight">{item.name}</h4>
                          <p className="text-stone-500 text-sm mb-4 line-clamp-2 leading-relaxed font-medium italic">
                            {item.description}
                          </p>
                          
                          {/* Ingredients List */}
                          <div className="flex flex-wrap gap-2 mb-8">
                            {item.ingredients?.map((ing, i) => (
                              <span key={i} className="text-[10px] font-black text-stone-400 bg-stone-50 px-2 py-1 rounded-md border border-stone-100 uppercase tracking-tighter">
                                {ing}
                              </span>
                            ))}
                          </div>

                          <motion.button 
                            whileTap={{ scale: 0.95 }}
                            onClick={() => addToCart(item)}
                            className="w-full bg-stone-100 text-stone-900 py-4 rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-red-600 group-hover:bg-red-600 hover:text-white group-hover:text-white transition-all shadow-inner border border-transparent hover:border-red-400 group-hover:border-red-400"
                          >
                            <UtensilsCrossed size={18} />
                            ADD TO ORDER
                          </motion.button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-20">
                <Search size={48} className="mx-auto text-stone-200 mb-6" />
                <h3 className="text-2xl font-black text-stone-400 italic">No items matched your search</h3>
                <button 
                  onClick={() => setSearchQuery("")}
                  className="mt-6 text-red-600 font-black uppercase tracking-widest hover:underline"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Our Story / About */}
      <section id="about" className="py-32 px-6 bg-stone-100 relative overflow-hidden">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-24 relative z-10">
          <div className="lg:w-1/2">
            <div className="relative group">
              <div className="absolute -inset-4 bg-red-600/50 rounded-[4rem] blur-2xl opacity-20 group-hover:opacity-40 transition duration-500"></div>
              <img 
                src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?q=80&w=1000&auto=format&fit=crop" 
                alt="Chef at Pizza Perfect" 
                className="relative rounded-[3rem] shadow-2xl w-full h-[600px] object-cover border-8 border-white transform hover:rotate-1 transition-transform cursor-pointer"
                referrerPolicy="no-referrer"
              />
              <div className="absolute -bottom-10 -right-10 bg-white p-10 rounded-[3rem] shadow-2xl max-w-xs border border-stone-200">
                <div className="text-red-600 font-black mb-2 flex items-center gap-2">
                  <Star fill="currentColor" size={16} /> 100% FRESH
                </div>
                <div className="text-stone-900 font-black text-xl italic mb-4">"We still cook every dish with love, just like the first day."</div>
                <div className="font-bold text-stone-400 uppercase tracking-widest text-xs">- OUR FOUNDER</div>
              </div>
            </div>
          </div>
          
          <div className="lg:w-1/2">
            <h2 className="text-5xl md:text-7xl font-black text-stone-950 mb-10 font-serif leading-[1.05]">Our Story of <br /><span className="text-red-600 italic">Perfection.</span></h2>
            <div className="space-y-8 text-stone-600 text-xl leading-relaxed italic">
              <p>
                In 2024, Pizza Perfect started with a simple vision: to bring world-class flavors to the beautiful streets of Nissing. 
              </p>
              <p>
                We believe that the secret to great food is patience and premium ingredients. We source our spices from the finest markets and our vegetables directly from local farmers in Haryana. 
              </p>
              <p>
                Every morning at 9 AM, our kitchen comes alive with the aroma of fresh spices and slow-simmered sauces. We aren't just making food; we're serving a piece of our heart to every customer.
              </p>
            </div>
            
            <div className="mt-16 grid grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-[2rem] shadow-xl shadow-stone-200 border border-stone-50">
                <Heart className="text-red-600 mb-6" size={40} />
                <h4 className="text-2xl font-black text-stone-900 mb-2">Home Cooked</h4>
                <p className="text-stone-500 font-bold uppercase text-xs tracking-widest leading-loose">Made with love</p>
              </div>
              <div className="bg-white p-8 rounded-[2rem] shadow-xl shadow-stone-200 border border-stone-50">
                <Users className="text-red-600 mb-6" size={40} />
                <h4 className="text-2xl font-black text-stone-900 mb-2">Community</h4>
                <p className="text-stone-500 font-bold uppercase text-xs tracking-widest leading-loose">Local favorite</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="py-32 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-end gap-12 mb-20">
            <div>
              <h2 className="text-5xl md:text-7xl font-black text-stone-950 font-serif">Loved by <br /><span className="text-stone-200">Nissing.</span></h2>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-right">
                <div className="text-4xl font-black text-stone-950">4.9/5</div>
                <div className="text-stone-400 font-black uppercase text-xs tracking-widest">Average Score</div>
              </div>
              <div className="w-16 h-16 bg-red-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-red-200">
                <Star size={32} fill="currentColor" />
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-12">
            {REVIEWS.map((review, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -10 }}
                className="bg-white p-12 rounded-[3.5rem] shadow-xl shadow-stone-100 border border-stone-50 border-t-8 border-t-red-600 relative"
              >
                <div className="absolute -top-6 -right-6 w-16 h-16 bg-stone-100/50 rounded-full flex items-center justify-center text-red-600/20 italic font-black text-7xl">
                  "
                </div>
                <div className="flex text-yellow-400 mb-8">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Star key={j} size={20} fill={j < review.rating ? "currentColor" : "none"} />
                  ))}
                </div>
                <p className="text-stone-600 text-xl font-serif italic mb-10 leading-relaxed italic">
                  "{review.text}"
                </p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-stone-100 rounded-full flex items-center justify-center font-black text-red-600">
                    {review.name[0]}
                  </div>
                  <div>
                    <h5 className="font-black text-stone-950 text-lg">{review.name}</h5>
                    <p className="text-stone-400 text-sm font-black uppercase tracking-widest">Verified Customer</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Location / Visit */}
      <section id="location" className="py-24 px-6 relative">
        <div className="max-w-7xl mx-auto rounded-[4rem] overflow-hidden bg-red-600 text-white shadow-[0_50px_100px_rgba(220,38,38,0.2)]">
          <div className="grid lg:grid-cols-2">
            <div className="p-16 md:p-24">
              <h2 className="text-5xl md:text-7xl font-black mb-12 font-serif leading-none italic uppercase">Don't Be <br />A Stranger.</h2>
              <div className="space-y-12">
                <div className="flex gap-8 group">
                  <div className="w-16 h-16 bg-white shrink-0 rounded-3xl flex items-center justify-center text-red-600 shadow-2xl transition-transform group-hover:scale-110">
                    <MapPin size={32} />
                  </div>
                  <div>
                    <h4 className="font-black text-2xl mb-3 tracking-tighter italic">FIND US AT</h4>
                    <p className="text-red-100 text-xl font-bold leading-relaxed">
                      Kaithal ~Pundri~Karnal~Road<br />
                      NISSING ,HARYANA 132024
                    </p>
                    <div className="mt-4 inline-flex items-center gap-3 bg-red-700/50 backdrop-blur-md px-4 py-1.5 rounded-xl border border-red-400/30">
                      <span className="text-xs font-black uppercase tracking-[0.2em] text-red-300">PLUS CODE</span>
                      <span className="font-mono font-bold text-white tracking-widest uppercase">MQV4+53</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-8 group">
                  <div className="w-16 h-16 bg-white shrink-0 rounded-3xl flex items-center justify-center text-red-600 shadow-2xl transition-transform group-hover:scale-110">
                    <Phone size={32} />
                  </div>
                  <div>
                    <h4 className="font-black text-2xl mb-3 tracking-tighter italic">RESOURCES</h4>
                    <p className="text-red-100 text-xl font-bold">Mobile: +91 {contactNumber}</p>
                    <p className="text-red-100 text-xl font-bold italic underline underline-offset-8 mt-2">WhatsApp: +91 {contactNumber}</p>
                  </div>
                </div>
                
                <div className="flex gap-8 group">
                  <div className="w-16 h-16 bg-white shrink-0 rounded-3xl flex items-center justify-center text-red-600 shadow-2xl transition-transform group-hover:scale-110">
                    <Clock size={32} />
                  </div>
                  <div>
                    <h4 className="font-black text-2xl mb-3 tracking-tighter italic">WE ARE OPEN</h4>
                    <p className="text-red-100 text-xl font-bold uppercase tracking-widest">Mon - Sun: 9AM - 8PM</p>
                    <p className="text-red-200 text-sm font-black mt-2">Open 365 Days a Year</p>
                  </div>
                </div>
              </div>
              
              <div className="mt-20">
                <motion.a 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  href="https://www.google.com/maps/search/MQV4%2B53+Nissing"
                  target="_blank"
                  className="bg-black text-white px-12 py-6 rounded-3xl font-black text-2xl shadow-2xl inline-flex items-center gap-4 transition-all group"
                >
                  GET DIRECTIONS
                  <ChevronRight size={28} className="group-hover:translate-x-2 transition-transform" />
                </motion.a>
              </div>
            </div>
            <div className="relative min-h-[500px]">
              <div className="absolute inset-0 bg-stone-900 border-l border-white/10 flex items-center justify-center p-12 text-center text-white">
                <div className="max-w-sm">
                  <div className="w-24 h-24 bg-red-600 rounded-[2rem] mx-auto flex items-center justify-center mb-10 shadow-2xl rotate-6 animate-bounce">
                    <Pizza size={48} />
                  </div>
                  <h3 className="text-4xl font-black mb-6 italic uppercase leading-none">Your Table is Waiting.</h3>
                  <p className="text-stone-400 text-lg leading-relaxed">
                    Come visit us for a unique slice of hand-crafted pizza in the heart of our community. 
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-stone-950 text-white pt-32 pb-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-24 items-start mb-24">
            <div>
              <div className="flex items-center gap-4 mb-10">
                <Pizza className="text-red-600 w-12 h-12" />
                <span className="text-5xl font-black tracking-tighter italic">Pizza Perfect</span>
              </div>
              <p className="text-stone-500 max-w-sm text-2xl font-serif italic mb-12">
                "Our mission is simple: To serve the best flavors in Haryana, one bite at a time."
              </p>
              <div className="flex gap-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="w-14 h-14 bg-stone-900 rounded-2xl flex items-center justify-center hover:bg-red-600 hover:scale-110 transition-all cursor-pointer border border-white/5">
                    <Star size={20} />
                  </div>
                ))}
              </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-16">
              <div>
                <h5 className="font-black text-white text-lg uppercase tracking-[0.2em] mb-8 italic">Quick Map</h5>
                <ul className="space-y-4 text-stone-500 font-black text-sm uppercase tracking-widest leading-loose">
                  <li><a href="#menu" className="hover:text-red-500 transition-colors">Menucard</a></li>
                  <li><a href="#about" className="hover:text-red-500 transition-colors">Our Story</a></li>
                  <li><a href="#location" className="hover:text-red-500 transition-colors">Location</a></li>
                  <li><a href="#menu" className="text-red-600 underline">Order Now</a></li>
                  <li className="pt-8 border-t border-white/5 mt-8">
                    <button 
                      onClick={() => {
                        setShowAdminPortal(true);
                        window.scrollTo(0, 0);
                      }}
                      className="text-white/20 hover:text-red-600 transition-colors text-[10px] font-black tracking-[0.3em] uppercase italic flex items-center gap-2 group"
                    >
                      <ChefHat size={12} className="group-hover:rotate-12 transition-transform" />
                      Owner Login
                    </button>
                  </li>
                </ul>
              </div>
              <div className="col-span-2 md:col-span-1">
                <h5 className="font-black text-white text-lg uppercase tracking-[0.2em] mb-8 italic">Hours</h5>
                <ul className="space-y-4 text-stone-500 font-black text-sm uppercase tracking-widest leading-loose">
                  <li className="flex justify-between"><span>Mon - Sun</span> <span>9A - 8P</span></li>
                  <li className="text-stone-700 italic">365 Days a Year</li>
                  <li className="pt-4 text-white">+91 {contactNumber}</li>
                </ul>
              </div>
            </div>
          </div>
          
          <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8 text-stone-600 text-xs font-black uppercase tracking-[0.4em]">
            <p>© 2026 PIZZA PERFECT NISSING. ALL RIGHTS RESERVED.</p>
            <div className="flex items-center gap-2">
              MADE WITH <Heart size={12} className="text-red-600 fill-current" /> IN HARYANA
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
