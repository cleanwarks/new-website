import RedirectClient from "./RedirectClient";

// Server component: looks up the booking, gets the Google Place ID / review link,
// and passes it to the client component that handles the actual redirect logic.
// Replace getReviewTarget with your real Supabase lookup.

interface PageProps {
  params: { bookingId: string };
}

const GOOGLE_PLACE_ID = "13678670360334045108"; // TODO: move to env var

async function getReviewTarget(bookingId: string) {
  // TODO: replace with real Supabase call, e.g.:
  // const { data } = await supabase
  //   .from("bookings")
  //   .select("id, customer_name")
  //   .eq("id", bookingId)
  //   .single();
  //
  // Also a good place to log review_link_clicked = true via a fire-and-forget
  // server action or API route, so you capture the click even if the user
  // bounces before reaching Google.

  return {
    bookingId,
    googleReviewUrl: `https://search.google.com/local/writereview?placeid=${GOOGLE_PLACE_ID}`,
  };
}

export default async function ReviewRedirectPage({ params }: PageProps) {
  const target = await getReviewTarget(params.bookingId);

  return <RedirectClient googleReviewUrl={target.googleReviewUrl} />;
}
