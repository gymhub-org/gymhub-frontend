import type { Locale } from "../services/auth";

/**
 * Inline markup used in legal text: `**bold**` and `[label](url)`.
 * Paths starting with `/` are in-app links, anything else opens a new tab.
 */
export type LegalBlock = { p: string } | { ul: string[] };

export interface LegalSection {
  heading: string;
  blocks: LegalBlock[];
}

export interface LegalDocument {
  title: string;
  updated: string;
  /** Shown above the text on translations; absent on the authoritative version. */
  translationNote?: string;
  sections: LegalSection[];
}

export type LegalKind = "privacy" | "terms";

const EMAIL =
  "[ivansevillano2005@gmail.com](mailto:ivansevillano2005@gmail.com)";

/** The English text is the authoritative one; other languages are translations. */
const en: Record<LegalKind, LegalDocument> = {
  privacy: {
    title: "Privacy Policy",
    updated: "Last updated: May 22, 2026",
    sections: [
      {
        heading: "1. Introduction",
        blocks: [
          {
            p: 'GymHub ("we", "our", or "us") is a personal fitness platform that helps you track workouts, plan routines, and visualise training analytics. This Privacy Policy explains what data we collect, how we use it, and the choices you have.',
          },
        ],
      },
      {
        heading: "2. Data We Collect",
        blocks: [
          {
            ul: [
              "**Google account information** — your name and email address, obtained via Google Sign-In.",
              "**Google Calendar data** — events from the calendar you select during setup, used solely to import and display your workout history inside GymHub.",
              "**Google Health data** (optional) — workouts, steps, heart rate, and sleep metrics if you connect your Google Health account (including data from your wearable device).",
              "**Workout records** — exercises, sets, reps, and weights you log directly in the app.",
            ],
          },
        ],
      },
      {
        heading: "3. How We Use Your Data",
        blocks: [
          {
            ul: [
              "To provide core app features: workout tracking, analytics, and calendar sync.",
              "To authenticate you securely using Google OAuth 2.0.",
              "We do not sell, rent, or share your data with third parties for advertising.",
              "We do not use your Google Calendar or Google Health data for any purpose beyond displaying it to you inside GymHub.",
            ],
          },
        ],
      },
      {
        heading: "4. Data Storage and Security",
        blocks: [
          {
            p: "Your data is stored in a secured database hosted on Render (render.com). OAuth tokens are stored encrypted and are only used to fetch your data from Google (Calendar and Google Health) on your behalf. We apply industry-standard security practices to protect your information.",
          },
        ],
      },
      {
        heading: "5. Google API Services User Data Policy",
        blocks: [
          {
            p: "GymHub's use of information received from Google APIs adheres to the [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy), including the Limited Use requirements. We only access the Google Calendar data that is strictly necessary to provide the workout-tracking features you requested.",
          },
        ],
      },
      {
        heading: "6. Your Rights",
        blocks: [
          {
            ul: [
              "You can disconnect your Google Calendar or Google Health connection at any time from the Settings page.",
              "You can request deletion of all your data by contacting us at the email below.",
              "You can revoke GymHub's access to your Google account at any time via [Google Account Permissions](https://myaccount.google.com/permissions).",
            ],
          },
        ],
      },
      {
        heading: "7. Data Retention",
        blocks: [
          {
            p: "We retain your data for as long as your account is active. If you delete your account, all associated data is removed from our servers within 30 days.",
          },
        ],
      },
      {
        heading: "8. Contact",
        blocks: [
          {
            p: `For any privacy-related questions or data deletion requests, contact us at: ${EMAIL}`,
          },
        ],
      },
    ],
  },
  terms: {
    title: "Terms of Service",
    updated: "Last updated: May 22, 2026",
    sections: [
      {
        heading: "1. Acceptance of Terms",
        blocks: [
          {
            p: 'By accessing or using GymHub ("the Service"), you agree to be bound by these Terms of Service. If you do not agree, do not use the Service.',
          },
        ],
      },
      {
        heading: "2. Description of Service",
        blocks: [
          {
            p: "GymHub is a personal fitness tracking platform that lets you log workouts, view analytics, and optionally sync data with Google Calendar and Google Health. The Service is provided free of charge for personal, non-commercial use.",
          },
        ],
      },
      {
        heading: "3. User Accounts",
        blocks: [
          {
            ul: [
              "You must sign in with a valid Google account. You are responsible for maintaining the security of your account.",
              "You agree not to use the Service for any unlawful purpose or in a way that could harm others.",
            ],
          },
        ],
      },
      {
        heading: "4. Third-Party Integrations",
        blocks: [
          {
            p: "The Service integrates with Google Calendar and Google Health. Your use of those integrations is also governed by Google's own Terms of Service and Privacy Policies. GymHub is not affiliated with Google LLC.",
          },
        ],
      },
      {
        heading: "5. Data and Privacy",
        blocks: [
          {
            p: "Your use of the Service is also governed by our [Privacy Policy](/privacy), which is incorporated into these Terms by reference.",
          },
        ],
      },
      {
        heading: "6. Disclaimer of Warranties",
        blocks: [
          {
            p: 'The Service is provided "as is" without warranties of any kind, express or implied. We do not guarantee that the Service will be uninterrupted, error-free, or secure. Fitness data provided by the app is for informational purposes only and is not medical advice.',
          },
        ],
      },
      {
        heading: "7. Limitation of Liability",
        blocks: [
          {
            p: "To the maximum extent permitted by law, GymHub and its developer shall not be liable for any indirect, incidental, or consequential damages arising from your use of the Service.",
          },
        ],
      },
      {
        heading: "8. Changes to Terms",
        blocks: [
          {
            p: "We may update these Terms from time to time. Continued use of the Service after changes are posted constitutes acceptance of the updated Terms.",
          },
        ],
      },
      {
        heading: "9. Contact",
        blocks: [{ p: `Questions about these Terms? Contact us at: ${EMAIL}` }],
      },
    ],
  },
};

const es: Record<LegalKind, LegalDocument> = {
  privacy: {
    title: "Política de privacidad",
    updated: "Última actualización: 22 de mayo de 2026",
    translationNote: "Esta es una traducción; prevalece la versión en inglés.",
    sections: [
      {
        heading: "1. Introducción",
        blocks: [
          {
            p: "GymHub («nosotros» o «nuestro») es una plataforma personal de fitness que te ayuda a registrar entrenamientos, planificar rutinas y visualizar analíticas de entrenamiento. Esta Política de privacidad explica qué datos recopilamos, cómo los usamos y qué opciones tienes.",
          },
        ],
      },
      {
        heading: "2. Datos que recopilamos",
        blocks: [
          {
            ul: [
              "**Información de la cuenta de Google** — tu nombre y tu correo electrónico, obtenidos mediante el inicio de sesión con Google.",
              "**Datos de Google Calendar** — eventos del calendario que eliges durante la configuración, usados únicamente para importar y mostrar tu historial de entrenamientos dentro de GymHub.",
              "**Datos de Google Health** (opcional) — entrenamientos, pasos, frecuencia cardíaca y métricas de sueño si conectas tu cuenta de Google Health (incluidos los datos de tu dispositivo wearable).",
              "**Registros de entrenamiento** — ejercicios, series, repeticiones y pesos que registras directamente en la app.",
            ],
          },
        ],
      },
      {
        heading: "3. Cómo usamos tus datos",
        blocks: [
          {
            ul: [
              "Para ofrecer las funciones principales de la app: seguimiento de entrenamientos, analíticas y sincronización con el calendario.",
              "Para autenticarte de forma segura mediante Google OAuth 2.0.",
              "No vendemos, alquilamos ni compartimos tus datos con terceros con fines publicitarios.",
              "No usamos tus datos de Google Calendar ni de Google Health para ningún fin distinto de mostrártelos dentro de GymHub.",
            ],
          },
        ],
      },
      {
        heading: "4. Almacenamiento y seguridad de los datos",
        blocks: [
          {
            p: "Tus datos se almacenan en una base de datos protegida alojada en Render (render.com). Los tokens de OAuth se guardan cifrados y solo se usan para obtener tus datos de Google (Calendar y Google Health) en tu nombre. Aplicamos prácticas de seguridad estándar del sector para proteger tu información.",
          },
        ],
      },
      {
        heading:
          "5. Política de datos de usuario de los servicios de las API de Google",
        blocks: [
          {
            p: "El uso que hace GymHub de la información recibida de las API de Google cumple la [Política de datos de usuario de los servicios de las API de Google](https://developers.google.com/terms/api-services-user-data-policy), incluidos los requisitos de uso limitado. Solo accedemos a los datos de Google Calendar estrictamente necesarios para ofrecer las funciones de seguimiento de entrenamientos que has solicitado.",
          },
        ],
      },
      {
        heading: "6. Tus derechos",
        blocks: [
          {
            ul: [
              "Puedes desconectar tu conexión con Google Calendar o Google Health en cualquier momento desde la página de Ajustes.",
              "Puedes solicitar la eliminación de todos tus datos escribiéndonos al correo indicado abajo.",
              "Puedes revocar en cualquier momento el acceso de GymHub a tu cuenta de Google en [Permisos de la cuenta de Google](https://myaccount.google.com/permissions).",
            ],
          },
        ],
      },
      {
        heading: "7. Conservación de los datos",
        blocks: [
          {
            p: "Conservamos tus datos mientras tu cuenta esté activa. Si eliminas tu cuenta, todos los datos asociados se borran de nuestros servidores en un plazo de 30 días.",
          },
        ],
      },
      {
        heading: "8. Contacto",
        blocks: [
          {
            p: `Para cualquier pregunta sobre privacidad o solicitud de eliminación de datos, escríbenos a: ${EMAIL}`,
          },
        ],
      },
    ],
  },
  terms: {
    title: "Términos del servicio",
    updated: "Última actualización: 22 de mayo de 2026",
    translationNote: "Esta es una traducción; prevalece la versión en inglés.",
    sections: [
      {
        heading: "1. Aceptación de los términos",
        blocks: [
          {
            p: "Al acceder o usar GymHub («el Servicio»), aceptas quedar vinculado por estos Términos del servicio. Si no estás de acuerdo, no uses el Servicio.",
          },
        ],
      },
      {
        heading: "2. Descripción del servicio",
        blocks: [
          {
            p: "GymHub es una plataforma personal de seguimiento de fitness que te permite registrar entrenamientos, consultar analíticas y, opcionalmente, sincronizar datos con Google Calendar y Google Health. El Servicio se ofrece de forma gratuita para uso personal y no comercial.",
          },
        ],
      },
      {
        heading: "3. Cuentas de usuario",
        blocks: [
          {
            ul: [
              "Debes iniciar sesión con una cuenta de Google válida. Eres responsable de mantener la seguridad de tu cuenta.",
              "Te comprometes a no usar el Servicio con fines ilícitos ni de forma que pueda perjudicar a otras personas.",
            ],
          },
        ],
      },
      {
        heading: "4. Integraciones de terceros",
        blocks: [
          {
            p: "El Servicio se integra con Google Calendar y Google Health. El uso de esas integraciones se rige también por los Términos del servicio y las Políticas de privacidad de Google. GymHub no está afiliado a Google LLC.",
          },
        ],
      },
      {
        heading: "5. Datos y privacidad",
        blocks: [
          {
            p: "El uso del Servicio se rige también por nuestra [Política de privacidad](/privacy), que se incorpora a estos Términos por referencia.",
          },
        ],
      },
      {
        heading: "6. Exclusión de garantías",
        blocks: [
          {
            p: "El Servicio se ofrece «tal cual», sin garantías de ningún tipo, expresas ni implícitas. No garantizamos que el Servicio sea ininterrumpido, esté libre de errores o sea seguro. Los datos de fitness que muestra la app son meramente informativos y no constituyen consejo médico.",
          },
        ],
      },
      {
        heading: "7. Limitación de responsabilidad",
        blocks: [
          {
            p: "En la máxima medida permitida por la ley, GymHub y su desarrollador no serán responsables de daños indirectos, incidentales o consecuentes derivados del uso del Servicio.",
          },
        ],
      },
      {
        heading: "8. Cambios en los términos",
        blocks: [
          {
            p: "Podemos actualizar estos Términos de vez en cuando. El uso continuado del Servicio tras la publicación de los cambios supone la aceptación de los Términos actualizados.",
          },
        ],
      },
      {
        heading: "9. Contacto",
        blocks: [
          {
            p: `¿Tienes preguntas sobre estos Términos? Escríbenos a: ${EMAIL}`,
          },
        ],
      },
    ],
  },
};

const DOCUMENTS: Record<Locale, Record<LegalKind, LegalDocument>> = { en, es };

/** The legal text in `locale`; the authoritative English one when missing. */
export const legalDocument = (locale: Locale, kind: LegalKind): LegalDocument =>
  (DOCUMENTS[locale] ?? en)[kind];
