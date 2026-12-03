

import { useState, useEffect } from "react";
import { useParams, Link, useNavigate, useSearchParams } from "react-router-dom";
import "../ForgotPassword/forgotpassword.css";
import { toast } from "react-toastify";
import { useStore } from "../../stores/StoreContext";
import { observer } from "mobx-react-lite";
import PasswordInput from "../../components/PasswordInput/passwordinput";

function Spinner() {
  return (
    <svg
      className="btn-spinner"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="3"
        strokeOpacity="0.25"
      />
      <path
        d="M12 2a10 10 0 0 1 10 10"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ResetPassword() {
  const { token } = useParams();
  const [searchParams] = useSearchParams();
  const isEmergency = searchParams.get("emergency") === "true";
  const { userStore } = useStore();
  const loading = userStore.loading.resetPassword;
  const navigate = useNavigate();

  const [tokenStatus, setTokenStatus] = useState("checking");
  const [invalidReason, setInvalidReason] = useState("");

  const [isSuccess, setIsSuccess] = useState(false);
  const [redirectTimer, setRedirectTimer] = useState(3);

  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState({});

  useEffect(() => {
    let isMounted = true;
    setTokenStatus("checking");
    setInvalidReason("");

    const checkToken = async () => {
      if (!token || !token.trim()) {
        if (isMounted) {
          setTokenStatus("invalid");
          setInvalidReason("No password reset token provided.");
        }
        return;
      }

      try {
        const res = await userStore.verifyResetToken(token.trim());
        if (isMounted) {
          if (res && res.valid === true) {
            setTokenStatus("valid");
          } else {
            setTokenStatus("invalid");
            setInvalidReason(
              res?.message || "This password reset link is invalid or has expired.",
            );
          }
        }
      } catch (err) {
        if (isMounted) {
          setTokenStatus("invalid");
          setInvalidReason(
            err?.message || "This password reset link is invalid or has expired.",
          );
        }
      }
    };

    checkToken();

    return () => {
      isMounted = false;
    };
  }, [token, userStore]);

  useEffect(() => {
    if (!isSuccess || redirectTimer === 0) {
      if (isSuccess && redirectTimer === 0) {
        navigate("/login");
      }
      return;
    }
    const interval = setInterval(() => {
      setRedirectTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isSuccess, redirectTimer, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    setError({
      ...error,
      [name]: "",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newError = {};

    if (!formData.password.trim()) {
      newError.password = "New password is required";
    } else if (formData.password.length < 6) {
      newError.password = "Password must be at least 6 characters";
    }

    if (!formData.confirmPassword.trim()) {
      newError.confirmPassword = "Confirm password is required";
    } else if (formData.password !== formData.confirmPassword) {
      newError.confirmPassword = "Passwords do not match";
    }

    if (Object.keys(newError).length > 0) {
      setError(newError);
      return;
    }

    setError({});

    try {
      const data = await userStore.resetPassword(token, formData.password);
      toast.success(data?.message || "Password reset successfully!");
      setIsSuccess(true);
      setRedirectTimer(3);
    } catch (err) {
      if (err?.field) {
        setError({ [err.field]: err.message });
      } else {
        toast.error(err?.message || "Failed to reset password");
      }
    }
  };

  return (
    <div className="auth-centered-page">
      <div className="auth-centered-card">
        <div className="auth-centered-logo">
          <div className="auth-mobile-logo-icon">U</div>
          <span>UserHub</span>
        </div>

        {tokenStatus === "checking" && (
          <div className="auth-state-box">
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                marginBottom: "16px",
              }}
            >
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  border: "3px solid var(--border)",
                  borderTopColor: "var(--accent)",
                  borderRadius: "50%",
                  animation: "btn-spin 0.8s linear infinite",
                }}
              />
            </div>
            <h3 style={{ fontSize: "1.15rem", fontWeight: "600", marginBottom: "8px" }}>
              Verifying reset link...
            </h3>
            <p className="auth-subtitle" style={{ marginBottom: 0 }}>
              Please wait while we validate your security link.
            </p>
          </div>
        )}

        {tokenStatus === "invalid" && (
          <div className="auth-state-box">
            <div className="auth-status-badge badge-danger">
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>

            <h2 className="auth-state-title">Link Expired or Invalid</h2>
            <p className="auth-state-desc">
              {invalidReason ||
                "This password reset link is invalid, has expired, or has already been used."}
            </p>

            <div className="auth-state-tip">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
              <span>
                For your account security, password reset links expire after 15 minutes.
              </span>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-full"
              onClick={() => navigate("/forgotpassword")}
            >
              Request New Reset Link
            </button>

            <div className="auth-footer" style={{ marginTop: "18px" }}>
              <Link to="/login">← Back to Sign In</Link>
            </div>
          </div>
        )}

        {tokenStatus === "valid" && isSuccess && (
          <div className="auth-state-box">
            <div className="auth-status-badge badge-emerald">
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>

            <h2 className="auth-state-title">Password Reset Successful!</h2>
            <p className="auth-state-desc">
              Your password has been updated. You can now sign in with your new credentials.
            </p>

            <button
              type="button"
              className="btn btn-primary btn-full"
              onClick={() => navigate("/login")}
            >
              Proceed to Sign In
            </button>

            <p className="redirect-countdown">
              Redirecting to sign in in <strong>{redirectTimer}s</strong>...
            </p>

            <div className="auth-footer" style={{ marginTop: "14px" }}>
              <Link to="/login">← Back to Sign In</Link>
            </div>
          </div>
        )}

        {tokenStatus === "valid" && !isSuccess && (
          <>
            {isEmergency && (
              <div
                style={{
                  backgroundColor: "#fef2f2",
                  border: "1px solid #fecaca",
                  borderRadius: "10px",
                  padding: "14px 16px",
                  marginBottom: "18px",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "12px",
                  color: "#991b1b",
                  fontSize: "0.88rem",
                  lineHeight: "1.45",
                  textAlign: "left",
                }}
              >
                <div style={{ fontSize: "1.3rem", lineHeight: 1 }}>🛑</div>
                <div>
                  <strong style={{ color: "#991b1b", display: "block", marginBottom: "3px" }}>
                    Emergency Account Lockdown Activated!
                  </strong>
                  <span>
                    All unauthorized active sessions across all devices have been terminated. Enter a new strong password below to regain exclusive control of your account.
                  </span>
                </div>
              </div>
            )}
            <h2 style={{ fontSize: "1.25rem", fontWeight: "700", marginBottom: "4px" }}>
              {isEmergency ? "Set New Secure Password" : "Set New Password"}
            </h2>
            <p className="auth-subtitle">
              {isEmergency
                ? "Your compromised password has been revoked. Set a new password to finish securing your account."
                : "Choose a strong password to protect your account."}
            </p>

            <form noValidate onSubmit={handleSubmit}>
              <label className="form-label" htmlFor="password">
                New Password
              </label>
              <PasswordInput
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Minimum 6 characters"
                error={error.password}
                disabled={loading}
              />

              <label className="form-label" htmlFor="confirmPassword">
                Confirm Password
              </label>
              <PasswordInput
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter new password"
                error={error.confirmPassword}
                disabled={loading}
              />

              <button
                type="submit"
                className="btn btn-primary btn-full reset-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Spinner /> Resetting...
                  </>
                ) : (
                  "Reset Password"
                )}
              </button>

              <div className="auth-footer">
                <Link to="/login">← Back to Sign In</Link>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default observer(ResetPassword);
