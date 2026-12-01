
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ApiError } from "../../src/lib/api";
import { useAuth } from "../../src/context/AuthContext";

export default function VerifyEmailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();

  const email = Array.isArray(params.email)
    ? params.email[0]
    : params.email ?? "";

  const { verifyEmail, resendVerificationCode } = useAuth();

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [error, setError] = useState("");

  useEffect(() => {
    if (countdown <= 0) return;

    const timer = setInterval(() => {
      setCountdown((previous) => Math.max(previous - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [countdown]);

  const handleVerify = async () => {
    if (!/^\d{6}$/.test(code)) {
      setError("Enter your 6-digit verification code.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      await verifyEmail(email, code);

      Alert.alert(
        "Email verified",
        "Your email has been verified successfully. You can now sign in.",
      );

      router.replace("/(auth)/login");
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.message
          : "Unable to verify your email. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0 || resending) return;

    setError("");
    setResending(true);

    try {
      await resendVerificationCode(email);
      setCountdown(60);
      setCode("");

      Alert.alert(
        "Request submitted",
        "If your email is eligible, a new verification code will be sent.",
      );
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.message
          : "Unable to resend your verification code.",
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.replace("/(auth)/login")}
          >
            <Text style={styles.backText}>← Back to login</Text>
          </TouchableOpacity>

          <View style={styles.content}>
            <View style={styles.iconContainer}>
              <Text style={styles.icon}>✉</Text>
            </View>

            <Text style={styles.title}>Verify your email</Text>

            <Text style={styles.description}>
              Enter the 6-digit verification code sent to:
            </Text>

            <Text style={styles.email}>{email}</Text>

            <TextInput
              style={styles.codeInput}
              value={code}
              onChangeText={(value) =>
                setCode(value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder="000000"
              placeholderTextColor="#999"
              keyboardType="number-pad"
              maxLength={6}
              textAlign="center"
              autoComplete="one-time-code"
              editable={!loading}
            />

            {error ? (
              <Text style={styles.errorText}>{error}</Text>
            ) : null}

            <TouchableOpacity
              style={[
                styles.verifyButton,
                loading && styles.disabledButton,
              ]}
              onPress={handleVerify}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.verifyButtonText}>Verify email</Text>
              )}
            </TouchableOpacity>

            <View style={styles.resendContainer}>
              <Text style={styles.resendLabel}>
                Didn't receive the code?
              </Text>

              <TouchableOpacity
                onPress={handleResend}
                disabled={countdown > 0 || resending}
              >
                <Text
                  style={[
                    styles.resendText,
                    (countdown > 0 || resending) &&
                      styles.resendDisabled,
                  ]}
                >
                  {resending
                    ? "Sending..."
                    : countdown > 0
                      ? `Resend code in ${countdown}s`
                      : "Resend code"}
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.footer}>
              Check your spam folder if you can't find the email.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
  },
  backButton: {
    alignSelf: "flex-start",
    paddingVertical: 10,
  },
  backText: {
    color: "#741B2B",
    fontSize: 15,
    fontWeight: "500",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 40,
  },
  iconContainer: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "#F8EDEF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  icon: {
    fontSize: 32,
    color: "#741B2B",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#191919",
    textAlign: "center",
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    color: "#666666",
    textAlign: "center",
    lineHeight: 23,
  },
  email: {
    fontSize: 15,
    fontWeight: "600",
    color: "#741B2B",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 28,
  },
  codeInput: {
    width: "100%",
    height: 64,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 14,
    backgroundColor: "#FAFAFA",
    fontSize: 28,
    fontWeight: "700",
    letterSpacing: 10,
    color: "#191919",
    marginBottom: 16,
  },
  errorText: {
    color: "#C62828",
    fontSize: 14,
    textAlign: "center",
    marginBottom: 16,
  },
  verifyButton: {
    width: "100%",
    height: 56,
    borderRadius: 14,
    backgroundColor: "#741B2B",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  disabledButton: {
    opacity: 0.7,
  },
  verifyButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  resendContainer: {
    marginTop: 28,
    alignItems: "center",
    gap: 8,
  },
  resendLabel: {
    color: "#666666",
    fontSize: 14,
  },
  resendText: {
    color: "#741B2B",
    fontSize: 15,
    fontWeight: "700",
  },
  resendDisabled: {
    color: "#999999",
  },
  footer: {
    marginTop: 28,
    fontSize: 13,
    color: "#888888",
    textAlign: "center",
    lineHeight: 20,
  },
});
