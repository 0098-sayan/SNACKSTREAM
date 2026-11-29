import { Link } from "react-router-dom";
import AuthLayout from "../../layouts/AuthLayout";
import { Icon } from "../../components/ui";

const OPTIONS = [
  {
    to: "/user/register",
    icon: "heart",
    title: "I'm hungry",
    text: "Watch, like and save dishes from kitchens near you.",
  },
  {
    to: "/food-partner/register",
    icon: "store",
    title: "I run a kitchen",
    text: "Upload videos of your dishes and grow your audience.",
  },
];

export default function ChooseRegister() {
  return (
    <AuthLayout
      title="Join SnackStream"
      subtitle="How will you be using SnackStream?"
      footer={
        <p>
          Already have an account?{" "}
          <Link to="/user/login" className="font-semibold text-white hover:text-primary">Sign in</Link>
        </p>
      }
    >
      <div className="space-y-3">
        {OPTIONS.map((o) => (
          <Link
            key={o.to}
            to={o.to}
            className="card group flex items-center gap-4 p-5 transition-colors hover:border-primary/50 hover:bg-surface-2"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <Icon name={o.icon} size={24} />
            </span>
            <span className="flex-1">
              <span className="block font-bold">{o.title}</span>
              <span className="block text-sm text-muted">{o.text}</span>
            </span>
            <Icon name="back" size={18} className="rotate-180 text-muted transition-transform group-hover:translate-x-1" />
          </Link>
        ))}
      </div>
    </AuthLayout>
  );
}
