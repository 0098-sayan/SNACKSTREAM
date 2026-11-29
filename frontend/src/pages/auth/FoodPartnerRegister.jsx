import { Link } from "react-router-dom";
import AuthLayout from "../../layouts/AuthLayout";
import { Field, FormError } from "../../components/Form";
import { Spinner } from "../../components/ui";
import useAuthForm from "../../hooks/useAuthForm";
import { authApi } from "../../lib/api";

export default function FoodPartnerRegister() {
  const { bind, submit, submitting, formError } = useAuthForm(
    { name: "", contactName: "", phone: "", email: "", password: "", address: "" },
    { request: authApi.registerPartner, successMessage: () => "Your store is ready. Upload your first dish!" }
  );

  return (
    <AuthLayout
      variant="partner"
      title="Register your kitchen"
      subtitle="Reach hungry customers with short food videos."
      footer={
        <>
          <p>
            Already a partner?{" "}
            <Link to="/food-partner/login" className="font-semibold text-white hover:text-primary">Sign in</Link>
          </p>
          <p>
            Just here to eat?{" "}
            <Link to="/user/register" className="font-semibold text-primary hover:text-primary-dark">Create a customer account</Link>
          </p>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        <FormError message={formError} />
        <Field label="Business name" autoComplete="organization" placeholder="Tasty Bites" required disabled={submitting} {...bind("name")} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Contact name" autoComplete="name" placeholder="Jane Doe" required disabled={submitting} {...bind("contactName")} />
          <Field label="Phone" type="tel" autoComplete="tel" placeholder="+1 555 123 4567" required disabled={submitting} {...bind("phone")} />
        </div>
        <Field label="Business email" type="email" autoComplete="email" placeholder="kitchen@example.com" required disabled={submitting} {...bind("email")} />
        <Field label="Password" hint="min. 6 characters" type="password" autoComplete="new-password" placeholder="••••••••" required disabled={submitting} {...bind("password")} />
        <Field label="Address" autoComplete="street-address" placeholder="123 Market Street, City" required disabled={submitting} {...bind("address")} />
        <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5">
          {submitting ? <><Spinner size={16} /> Creating store…</> : "Create partner account"}
        </button>
      </form>
    </AuthLayout>
  );
}
