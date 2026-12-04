import { Resend } from "resend";
import { firestoreService } from "./data-service.js";

let resendClient: Resend | null = null;

function getResendClient(): Resend | null {
  if (!resendClient) {
    const key = process.env.RESEND_API_KEY;
    if (!key) {
      console.warn("WARNING: RESEND_API_KEY environment variable is missing. Email features will be disabled.");
      return null;
    }
    resendClient = new Resend(key);
  }
  return resendClient;
}

export async function sendEmail(to: string, subject: string, html: string, replyTo?: string) {
  const resend = getResendClient();
  if (!resend) {
    console.warn(`Email sending skipped for [${to}] - RESEND_API_KEY is not configured.`);
    return;
  }

  let fromAddress = process.env.RESEND_FROM || "Criattus Solutions <onboarding@resend.dev>";
  
  // If the user provided a personal email like hotmail/gmail as RESEND_FROM, 
  // Resend will reject it unless the domain is verified.
  if (fromAddress.includes("@hotmail.com") || fromAddress.includes("@gmail.com") || fromAddress.includes("@outlook.com")) {
    console.warn(`WARNING: ${fromAddress} is a personal email domain and likely not verified in Resend. Falling back to onboarding@resend.dev`);
    fromAddress = "Criattus Solutions <onboarding@resend.dev>";
  }

  // Detect Resend Sandbox/Onboarding mode
  const isSandbox = fromAddress.includes("onboarding@resend.dev");
  let targetTo = to;
  let redirected = false;

  // If in sandbox, Resend ONLY allows sending to the account owner email.
  const verifiedEmail = process.env.RESEND_TO || "thayarasoaresferreira@hotmail.com"; 

  if (isSandbox && to !== verifiedEmail) {
    console.log(`[Resend Sandbox] Redirecting email intended for ${to} to verified owner ${verifiedEmail}`);
    targetTo = verifiedEmail;
    redirected = true;
    subject = `[SANDBOX REDIRECT: ${to}] ${subject}`;
    html = `<div style="background: #fff3cd; color: #856404; padding: 15px; border: 1px solid #ffeeba; margin-bottom: 20px; border-radius: 4px;">
      <strong>Resend Sandbox Mode:</strong> This email was originally intended for <u>${to}</u>. 
      Because you are using the default Resend onboarding domain, emails can only be sent to your verified account owner address.
    </div>${html}`;
  }

  const logData: any = {
    to_original: to,
    to_final: targetTo,
    subject: subject,
    status: 'pending',
    provider: 'resend',
    redirected: redirected,
    created_at: new Date().toISOString()
  };

  try {
    console.log(`Attempting to send email to ${targetTo} via Resend...`);
    const { data, error } = await resend.emails.send({
      from: fromAddress,
      to: targetTo,
      subject,
      html,
      replyTo: replyTo,
    });

    if (error) {
      logData.status = 'error';
      logData.error_message = error.message;
      try { await firestoreService.create("email_logs", logData); } catch(e) {}
      
      if (error.name === "validation_error" && error.message.includes("not verified")) {
        console.error("CRITICAL: The domain in RESEND_FROM is not verified in Resend.");
      }
      throw error;
    }

    logData.status = 'sent';
    logData.provider_id = data?.id;
    try { await firestoreService.create("email_logs", logData); } catch(e) {}

    console.log(`Email successfully sent to ${to}. Resend ID: ${data?.id}`);
  } catch (error: any) {
    logData.status = 'error';
    logData.error_message = error.message;
    try { await firestoreService.create("email_logs", logData); } catch(e) {}
    
    console.error(`Failed to send email to ${to}:`, error.message || error);
    throw error;
  }
}
