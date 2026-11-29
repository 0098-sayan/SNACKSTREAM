import { Link } from "react-router-dom";
import AuthLayout from "../../layouts/AuthLayout";
import { Field, FormError } from "../../components/Form";
import { Spinner } from "../../components/ui";
import useAuthForm from "../../hooks/useAuthForm";
import { authApi } from "../../lib/api";

export default function FoodPartnerLogin() {
  const { bind, submit, submitting, formError } = useAuthForm(
    { email: "", password: "" },
    { request: authApi.loginPartner, successMessage: (d) => `Welcome back, ${d.foodPartner.name}!` }
  );

  return (
    <AuthLayout
      variant="partner"
      title="Partner sign in"
      subtitle="Manage your store, videos and insights."
      footer={
        <>
          <p>
            New partner?{" "}
            <Link to="/food-partner/register" className="font-semibold text-white hover:text-primary">Register your kitchen</Link>
          </p>
          <p>
            Looking for food?{" "}
            <Link to="/user/login" className="font-semibold text-primary hover:text-primary-dark">Customer sign in</Link>
          </p>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        <FormError message={formError} />
        <Field label="Business email" type="email" autoComplete="email" placeholder="kitchen@example.com" required disabled={submitting} {...bind("email")} />
        <Field label="Password" type="password" autoComplete="current-password" placeholder="••••••••" required disabled={submitting} {...bind("password")} />
        <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5">
          {submitting ? <><Spinner size={16} /> Signing in…</> : "Sign in"}
        </button>
      </form>
    </AuthLayout>
  );
}
