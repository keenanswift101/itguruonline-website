import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import ContactForm from "@/components/forms/ContactForm";
import { Reveal } from "@/components/ui/Reveal";
import { getBusinessSettings } from "@/lib/business-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Get in Touch",
  description:
    "Contact IT-Guru Online for remote support, network services, web hosting, or general IT enquiries. Based in Kuils River, South Africa. We reply within one business day.",
};

export default async function ContactPage() {
  const { identity } = await getBusinessSettings();
  const contactEmail = identity.email;
  const contactPhone = identity.phone;
  const contactAddress = identity.addressLines.join(", ");

  const contactDetails = [
    {
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" />
        </svg>
      ),
      label: "Phone / WhatsApp",
      value: contactPhone,
      href: `tel:${contactPhone.replace(/\s/g, "")}`,
    },
    {
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
        </svg>
      ),
      label: "General Enquiries",
      value: contactEmail,
      href: `mailto:${contactEmail}`,
    },
    {
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
      ),
      label: "Office Hours",
      value: "Mon – Fri, 08:30 – 17:00",
      href: null,
    },
    {
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
        </svg>
      ),
      label: "Location",
      value: contactAddress,
      href: "https://maps.google.com/?q=Kuils+River,+Western+Cape,+South+Africa",
    },
  ];

  return (
    <div className="relative">
      <div className="fixed inset-0 -z-10">
        <Image src="/bg-image.jpg" alt="" fill className="object-cover object-center" aria-hidden="true" priority />
        <div className="absolute inset-0 bg-slate-950/55 backdrop-blur-sm" aria-hidden="true" />
      </div>

      {/* Hero */}
      <section className="relative overflow-hidden py-10 sm:py-14" aria-label="Contact hero">
        <div className="flex justify-center mb-8">
          <Image
            src="/FullLogo_Transparent.png"
            alt="IT-Guru Online"
            width={360}
            height={120}
            priority
            className="h-20 sm:h-24 w-auto saturate-200 contrast-125"
          />
        </div>
        <Reveal className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="mb-4 font-mono text-xs font-bold uppercase tracking-[0.25em] text-primary-400">
            ~/contact
          </p>
          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">Get in Touch</h1>
          <div className="mx-auto mt-5 h-1 w-16 rounded-full bg-primary-500" />
          <p className="mt-6 max-w-2xl mx-auto text-lg text-slate-300">
            Have a question about our services, pricing, or your account? We&apos;re here to help.
            Send us a message and we&apos;ll get back to you within one business day.
          </p>
        </Reveal>
      </section>

      {/* Main content */}
      <section className="relative overflow-hidden py-16 sm:py-24 pb-0 sm:pb-0">
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-3">

            {/* Contact details sidebar */}
            <Reveal className="lg:col-span-1 space-y-6">
              <div>
                <h2 className="text-xl font-semibold">Contact Details</h2>
                <p className="mt-1 text-sm text-(--text-secondary)">
                  Reach us directly or use the form to send a message.
                </p>
              </div>

              <div className="space-y-4">
                {contactDetails.map((item) => (
                  <div key={item.label} className="flex items-start gap-3">
                    <div className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-700/10 text-primary-700">
                      {item.icon}
                    </div>
                    <div>
                      <p className="text-xs font-medium text-(--text-secondary) uppercase tracking-wide">
                        {item.label}
                      </p>
                      {item.href ? (
                        <a
                          href={item.href}
                          className="text-sm font-medium hover:text-primary-700 transition-colors"
                          {...(item.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        >
                          {item.value}
                        </a>
                      ) : (
                        <p className="text-sm font-medium">{item.value}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* WhatsApp CTA */}
              <a
                href="https://wa.me/27729627608"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-xl border border-(--border-color) bg-(--bg-primary) p-4 hover:border-primary-700 transition-colors group"
              >
                <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-500 text-white">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-semibold group-hover:text-primary-700 transition-colors">
                    Chat on WhatsApp
                  </p>
                  <p className="text-xs text-(--text-secondary)">{contactPhone}</p>
                </div>
                <svg className="ml-auto h-4 w-4 text-(--text-secondary) group-hover:text-primary-700 transition-colors" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                </svg>
              </a>
            </Reveal>

            {/* Contact form */}
            <Reveal delayMs={80} className="lg:col-span-2">
              <div className="rounded-2xl border border-(--border-color) bg-(--bg-primary) p-6 sm:p-8">
                <h2 className="text-xl font-semibold mb-6">Send a Message</h2>
                <Suspense>
                  <ContactForm />
                </Suspense>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
      {/* Google Maps embed */}
      <section className="relative overflow-hidden py-16 sm:py-24" aria-label="Our location">
        <Reveal className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-xl font-semibold mb-6">Find Us</h2>
          <div className="rounded-2xl overflow-hidden border border-(--border-color) h-72 sm:h-96">
            <iframe
              src="https://maps.google.com/maps?q=Kuils+River,+Western+Cape,+South+Africa&t=&z=13&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="IT-Guru Online location — Kuils River, Western Cape"
            />
          </div>
        </Reveal>
      </section>
    </div>
  );
}
