import { Link } from "react-router-dom";
import AuthLayout from "../../layouts/AuthLayout";
import { Field, FormError } from "../../components/Form";
import { Spinner } from "../../components/ui";
import useAuthForm from "../../hooks/useAuthForm";
import { authApi } from "../../lib/api";

export default function UserLogin() {
  const { bind, submit, submitting, formError } = useAuthForm(
    { email: "", password: "" },
    { request: authApi.loginUser, successMessage: (d) => `Welcome back, ${d.user.fullName.split(" ")[0]}!` }
  );

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue your food journey."
      footer={
        <>
          <p>
            New to SnackStream?{" "}
            <Link to="/user/register" className="font-semibold text-white hover:text-primary">Create an account</Link>
          </p>
          <p>
            Own a kitchen?{" "}
            <Link to="/food-partner/login" className="font-semibold text-primary hover:text-primary-dark">Partner sign in</Link>
          </p>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        <FormError message={formError} />
        <Field label="Email" type="email" autoComplete="email" placeholder="you@example.com" required disabled={submitting} {...bind("email")} />
        <Field label="Password" type="password" autoComplete="current-password" placeholder="••••••••" required disabled={submitting} {...bind("password")} />
        <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5">
          {submitting ? <><Spinner size={16} /> Signing in…</> : "Sign in"}
        </button>
      </form>
    </AuthLayout>
  );
}
