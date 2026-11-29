import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getErrorMessage, getFieldErrors } from "../lib/api";
import { ROLES, useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";

/** Shared submit logic for the four auth forms. */
export default function useAuthForm(initial, { request, successMessage }) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const bind = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (e) => {
      setValues((v) => ({ ...v, [name]: e.target.value }));
      if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
    },
  });

  const submit = async (e, transform = (v) => v) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError("");
    setErrors({});
    try {
      const { data } = await request(transform(values));
      const type = data.type || ROLES.USER;
      login(data.user || data.foodPartner, type);
      if (successMessage) toast.success(successMessage(data));
      const fallback = type === ROLES.PARTNER ? "/dashboard" : "/";
      const from = location.state?.from;
      navigate(from && !from.startsWith("/user/") && !from.startsWith("/food-partner/login") ? from : fallback, {
        replace: true,
      });
    } catch (err) {
      setErrors(getFieldErrors(err));
      setFormError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return { values, setErrors, errors, formError, setFormError, submitting, bind, submit };
}
