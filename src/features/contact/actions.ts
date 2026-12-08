"use server";

import { leadSchema, type InquiryFormState } from "@/lib/contact";
import { deliverLead } from "@/lib/lead-delivery";
import { getMessageValue, loadMessages } from "@/lib/messages";
import { isValidLocale, type Locale } from "@/i18n/routing";

type LeadFormMessages = {
  success: string;
  error: string;
  deliveryError: string;
  validation: {
    fullName: string;
    contact: string;
    track: string;
    consent: string;
  };
};

function stringValue(formData: FormData, key: string) {
  return String(formData.get(key) ?? "");
}

export async function submitInquiry(
  _previousState: InquiryFormState,
  formData: FormData,
): Promise<InquiryFormState> {
  const localeCandidate = stringValue(formData, "locale");
  const locale: Locale = isValidLocale(localeCandidate) ? localeCandidate : "en";
  const messages = await loadMessages(locale);
  const formMessages = getMessageValue<LeadFormMessages>(messages, "LeadForm");

  const parsed = leadSchema.safeParse({
    locale,
    sourcePage: stringValue(formData, "sourcePage"),
    fullName: stringValue(formData, "fullName"),
    whatsapp: stringValue(formData, "whatsapp"),
    email: stringValue(formData, "email"),
    track: stringValue(formData, "track"),
    goal: stringValue(formData, "goal"),
    consent: stringValue(formData, "consent"),
    utmSource: stringValue(formData, "utmSource"),
    utmMedium: stringValue(formData, "utmMedium"),
    utmCampaign: stringValue(formData, "utmCampaign"),
    referrer: stringValue(formData, "referrer"),
    website: stringValue(formData, "website"),
  });

  if (!parsed.success) {
    const flattened = parsed.error.flatten().fieldErrors;
    const missingContact =
      stringValue(formData, "whatsapp").trim().length === 0 &&
      stringValue(formData, "email").trim().length === 0;

    return {
      status: "error",
      message: formMessages.error,
      fieldErrors: {
        fullName: flattened.fullName?.[0] ? formMessages.validation.fullName : undefined,
        whatsapp: missingContact ? formMessages.validation.contact : undefined,
        email: flattened.email?.[0]
          ? "Please enter a valid email address."
          : undefined,
        track: flattened.track?.[0] ? formMessages.validation.track : undefined,
        consent: flattened.consent?.[0] ? formMessages.validation.consent : undefined,
      },
    };
  }

  try {
    await deliverLead({
      timestamp: new Date().toISOString(),
      ...parsed.data,
    });
  } catch (error) {
    console.error("Inquiry delivery failed", error);
    return {
      status: "error",
      message: formMessages.deliveryError,
      deliveryFailed: true,
    };
  }

  return {
    status: "success",
    message: formMessages.success,
  };
}
