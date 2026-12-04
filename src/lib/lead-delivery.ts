import { getStore, isDatabaseConfigured } from "@/features/ielts/store";

export type LeadDeliveryResponse = {
  ok?: boolean;
  leadId?: string;
  error?: string;
};

async function readLeadDeliveryResponse(response: Response) {
  const body = await response.text();

  if (!body.trim()) {
    throw new Error("Lead delivery returned an empty response.");
  }

  try {
    return JSON.parse(body) as LeadDeliveryResponse;
  } catch {
    throw new Error("Lead delivery returned an invalid JSON response.");
  }
}

/**
 * Every enquiry is saved to the database when one is configured, and also sent to the Apps Script endpoint when
 * that is configured. The form only reports success if at least one of them really took the message. In production
 * with neither set up, delivery fails loudly instead of pretending the message was received.
 */
export async function deliverLead(values: Record<string, unknown>) {
  const endpoint = process.env.GOOGLE_APPS_SCRIPT_LEADS_ENDPOINT;
  const databaseConfigured = isDatabaseConfigured();
  let saved = false;

  if (databaseConfigured) {
    try {
      await getStore().addContact(values);
      saved = true;
    } catch (error) {
      console.error("Could not save the enquiry to the database", error);
      if (!endpoint) throw error;
    }
  }

  if (!endpoint) {
    if (saved) return { ok: true } satisfies LeadDeliveryResponse;
    if (process.env.NODE_ENV === "production") {
      throw new Error("Enquiry could not be stored: set DATABASE_URL or GOOGLE_APPS_SCRIPT_LEADS_ENDPOINT.");
    }
    console.info("Lead received but nothing is configured to store it (development only)", values);
    return { ok: true } satisfies LeadDeliveryResponse;
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        secret: process.env.LEAD_FORM_SHARED_SECRET ?? "",
        ...values,
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Lead delivery failed with ${response.status}`);
    }

    const result = await readLeadDeliveryResponse(response);

    if (!result.ok) {
      throw new Error(result.error || "Lead delivery was rejected.");
    }

    return result;
  } catch (error) {
    // The message is already safe in the database, so the visitor is not told it failed.
    if (saved) {
      console.error("Apps Script delivery failed, enquiry kept in the database", error);
      return { ok: true } satisfies LeadDeliveryResponse;
    }
    throw error;
  }
}
