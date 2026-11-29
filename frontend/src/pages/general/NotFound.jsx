import { Link } from "react-router-dom";
import { EmptyState } from "../../components/ui";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <EmptyState
        icon="compass"
        title="Page not found"
        message="The page you're looking for doesn't exist or has moved."
        action={<Link to="/" className="btn-primary">Back to home</Link>}
      />
    </div>
  );
}
