import { Link } from "react-router-dom";
import AuthLayout from "../../layouts/AuthLayout";
import { Field, FormError } from "../../components/Form";
import { Spinner } from "../../components/ui";
import useAuthForm from "../../hooks/useAuthForm";
import { authApi } from "../../lib/api";

export default function UserRegister() {
  const { bind, submit, submitting, formError, errors } = useAuthForm(
    { firstName: "", lastName: "", email: "", password: "" },
    { request: authApi.registerUser, successMessage: () => "Account created. Welcome to SnackStream!" }
  );

  const onSubmit = (e) =>
    submit(e, ({ firstName, lastName, email, password }) => ({
      fullName: `${firstName.trim()} ${lastName.trim()}`.trim(),
      email,
      password,
    }));

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join to like, save and comment on the dishes you love."
      footer={
        <>
          <p>
            Already have an account?{" "}
            <Link to="/user/login" className="font-semibold text-white hover:text-primary">Sign in</Link>
          </p>
          <p>
            Own a kitchen?{" "}
            <Link to="/food-partner/register" className="font-semibold text-primary hover:text-primary-dark">Register as a partner</Link>
          </p>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        <FormError message={formError} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="First name" autoComplete="given-name" placeholder="Jane" required disabled={submitting} {...bind("firstName")} error={errors.fullName} />
          <Field label="Last name" autoComplete="family-name" placeholder="Doe" disabled={submitting} {...bind("lastName")} />
        </div>
        <Field label="Email" type="email" autoComplete="email" placeholder="you@example.com" required disabled={submitting} {...bind("email")} />
        <Field label="Password" hint="min. 6 characters" type="password" autoComplete="new-password" placeholder="••••••••" required minLength={6} disabled={submitting} {...bind("password")} />
        <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5">
          {submitting ? <><Spinner size={16} /> Creating account…</> : "Create account"}
        </button>
      </form>
    </AuthLayout>
  );
}
