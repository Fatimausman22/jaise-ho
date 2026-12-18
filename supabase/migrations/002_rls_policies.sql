-- ============================================================
-- Jaise Ho — PostgreSQL / Supabase Migration 002: Row Level Security
-- ============================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.size_charts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.size_chart_rows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.try_before_pay_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collaboration_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collaboration_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- Profiles: own profile or admin
CREATE POLICY "Users read own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Users update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id AND role = 'customer');
CREATE POLICY "Admins manage profiles" ON public.profiles
  FOR ALL USING (public.is_admin());

-- Addresses: own addresses or admin
CREATE POLICY "Users manage own addresses" ON public.addresses
  FOR ALL USING (auth.uid() = user_id OR public.is_admin());

-- Public catalogue read policies
CREATE POLICY "Public read active categories" ON public.categories
  FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admin write categories" ON public.categories
  FOR ALL USING (public.is_admin());

CREATE POLICY "Public read size charts" ON public.size_charts
  FOR SELECT USING (TRUE);
CREATE POLICY "Admin write size charts" ON public.size_charts
  FOR ALL USING (public.is_admin());

CREATE POLICY "Public read size chart rows" ON public.size_chart_rows
  FOR SELECT USING (TRUE);
CREATE POLICY "Admin write size chart rows" ON public.size_chart_rows
  FOR ALL USING (public.is_admin());

CREATE POLICY "Public read published products" ON public.products
  FOR SELECT USING (is_published = TRUE OR public.is_admin());
CREATE POLICY "Admin write products" ON public.products
  FOR ALL USING (public.is_admin());

CREATE POLICY "Public read product images" ON public.product_images
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND (p.is_published = TRUE OR public.is_admin()))
  );
CREATE POLICY "Admin write product images" ON public.product_images
  FOR ALL USING (public.is_admin());

CREATE POLICY "Public read product variants" ON public.product_variants
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND (p.is_published = TRUE OR public.is_admin()))
  );
CREATE POLICY "Admin write product variants" ON public.product_variants
  FOR ALL USING (public.is_admin());

-- Carts & Wishlists: own only
CREATE POLICY "Users manage own carts" ON public.carts
  FOR ALL USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Users manage own cart items" ON public.cart_items
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_id AND (c.user_id = auth.uid() OR public.is_admin()))
  );

CREATE POLICY "Users manage own wishlist" ON public.wishlists
  FOR ALL USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Users manage own wishlist items" ON public.wishlist_items
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.wishlists w WHERE w.id = wishlist_id AND (w.user_id = auth.uid() OR public.is_admin()))
  );

-- Orders: users read own orders; admins manage all
CREATE POLICY "Users read own orders" ON public.orders
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Admin manage orders" ON public.orders
  FOR ALL USING (public.is_admin());

CREATE POLICY "Users read own order items" ON public.order_items
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.user_id = auth.uid() OR public.is_admin()))
  );
CREATE POLICY "Admin manage order items" ON public.order_items
  FOR ALL USING (public.is_admin());

CREATE POLICY "Users read own order history" ON public.order_status_history
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.user_id = auth.uid() OR public.is_admin()))
  );
CREATE POLICY "Admin manage order history" ON public.order_status_history
  FOR ALL USING (public.is_admin());

CREATE POLICY "Users read own TBYP requests" ON public.try_before_pay_requests
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.user_id = auth.uid() OR public.is_admin()))
  );
CREATE POLICY "Admin manage TBYP requests" ON public.try_before_pay_requests
  FOR ALL USING (public.is_admin());

-- Reviews: public reads approved; authenticated inserts; admin moderates
CREATE POLICY "Public read approved reviews" ON public.reviews
  FOR SELECT USING (is_approved = TRUE OR public.is_admin());
CREATE POLICY "Users submit reviews" ON public.reviews
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin manage reviews" ON public.reviews
  FOR ALL USING (public.is_admin());

-- Collaborations: public can submit; only admins can read/manage
CREATE POLICY "Public submit collaborations" ON public.collaboration_submissions
  FOR INSERT WITH CHECK (rights_consent = TRUE AND contact_consent = TRUE);
CREATE POLICY "Admin manage collaborations" ON public.collaboration_submissions
  FOR ALL USING (public.is_admin());

CREATE POLICY "Public attach collaboration files" ON public.collaboration_files
  FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Admin manage collaboration files" ON public.collaboration_files
  FOR ALL USING (public.is_admin());

-- FAQs & Public Settings
CREATE POLICY "Public read published FAQs" ON public.faqs
  FOR SELECT USING (is_published = TRUE OR public.is_admin());
CREATE POLICY "Admin manage FAQs" ON public.faqs
  FOR ALL USING (public.is_admin());

CREATE POLICY "Public subscribe newsletter" ON public.newsletter_subscribers
  FOR INSERT WITH CHECK (consent_given = TRUE);
CREATE POLICY "Admin read newsletter" ON public.newsletter_subscribers
  FOR SELECT USING (public.is_admin());

CREATE POLICY "Public submit contact" ON public.contact_messages
  FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Admin manage contact" ON public.contact_messages
  FOR ALL USING (public.is_admin());

CREATE POLICY "Public read site settings" ON public.site_settings
  FOR SELECT USING (TRUE);
CREATE POLICY "Admin write site settings" ON public.site_settings
  FOR ALL USING (public.is_admin());

CREATE POLICY "Admin read/write audit logs" ON public.admin_audit_logs
  FOR ALL USING (public.is_admin());
