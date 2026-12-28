import "./css/StaticPage.css";
import Navbar from "./components/Navbar";
import SEO from "./SEO";

const SECTIONS = [
  {
    title: "1. How pickup works",
    body: `Choose your area, a date and a one-hour window, then pay the pickup fee shown for your area. We'll collect your device from your address in Abuja during that window.\n\nYou can follow each step under Shipments in your Fixer account. We don't have a walk-in office, so please don't travel to drop off a device.`,
  },
  {
    title: "2. Accepted devices",
    body: `We accept smartphones, laptops, tablets, desktop computers, gaming consoles, smart watches, and most personal electronic devices. We do not currently accept large household electronics (TVs, printers, home appliances) or devices that aren't safe to transport, such as those with a swollen battery or exposed broken glass.`,
  },
  {
    title: "3. Before we collect your device",
    body: `Please back up your data, and remove any SIM card, memory card and accessories we don't need. Some repairs, such as reinstalling Windows or replacing storage, can erase what's on the device.`,
  },
  {
    title: "4. Diagnosis & quote",
    body: `We'll check your device and send you a quote showing what we found, the repair cost and the return delivery fee.\n\nNo repair work begins until you have approved the quote and paid. If you decline, we won't repair the device, and only the return delivery fee applies.`,
  },
  {
    title: "5. Who does the repair & how long it takes",
    body: `We do most repairs ourselves. Some, such as motherboard or screen repairs, may be done by a specialist repairer we work with. Fixer remains your point of contact throughout.\n\nRepair time depends on the fault and on whether parts are available. Specialist repairs usually take longer. We'll tell you what to expect and let you know about delays.`,
  },
  {
    title: "6. Return delivery",
    body: `When your device is ready, we'll bring it back to the address you gave us. Return delivery is charged separately from the repair and is shown in your quote before you pay.`,
  },
  {
    title: "7. Warranty on repairs",
    body: `Our labour is covered for 30 days from the day your device is returned, or from the day of a visit. If the same fault comes back because of our work in that time, we'll redo the work without charging for labour.\n\nReplacement parts are covered by the supplier's warranty, where there is one. We'll tell you what applies to your part. The warranty doesn't cover new damage, liquid damage, or faults unrelated to the original repair.`,
  },
  {
    title: "8. Device safety & liability",
    body: `We're responsible for taking reasonable care of your device while it's with us or with a specialist we've sent it to. If it's lost or damaged in that time, contact us straight away so we can look into it and put things right with you.\n\nFixer doesn't currently insure devices. If yours is especially valuable, tell us before we collect it.`,
  },
  {
    title: "9. Home and office visits",
    body: `When you book a visit, you pay the labour price and the transport fee for your area upfront. Parts and software licences are extra, and we agree their price with you before fitting anything.\n\nIf we find the device needs a specialist or more time, we can take it away for repair with your permission. There is no pickup fee, and you approve a quote before that repair starts.`,
  },
  {
    title: "10. Cancellations and refunds",
    body: `Visits: cancel from your appointments page, or contact us on WhatsApp or at support@fixerng.app. If you cancel by the day before, we refund everything you paid. If you cancel on the day, before your visit time, we keep the transport fee and refund the labour. If we have to cancel, we refund everything.\n\nPickups: contact us as early as you can. The pickup fee is non-refundable once someone has been assigned to collect your device.\n\nNothing in this policy takes away your rights under Nigerian consumer law.`,
  },
];

export default function ShipmentPolicy() {
  return (
    <div className="static-page">
      <SEO
        title="Device Shipment & Repair Policy"
        description="How Fixer's device pickup, diagnosis, repair estimate, and delivery process works, including accepted devices, warranty and return delivery."
        path="/shipment-policy"
      />
<Navbar />
      <section className="static-hero">
        <p className="static-hero__eyebrow">Shipment Policy</p>
        <h1 className="static-hero__title">How device shipment &amp; repair works</h1>
        <p className="static-hero__sub">Last updated: December 2026</p>
      </section>

      <section className="static-section">
        <div className="static-section__inner static-section__inner--narrow">

          <div className="policy-intro">
            <p>
              This policy explains how Fixer handles your device once you submit a shipment request —
              from pickup to diagnosis, repair, and safe return. Please read it carefully before sending in your device.
            </p>
          </div>

          <div className="policy-sections">
            {SECTIONS.map(s => (
              <div className="policy-section" key={s.title}>
                <h2 className="policy-section__title">{s.title}</h2>
                {s.body.split("\n\n").map((para, i) => (
                  <p className="policy-section__body" key={i}>{para}</p>
                ))}
              </div>
            ))}
          </div>

          <div className="policy-contact">
            <p>Questions about our shipment policy?</p>
            <a href="/contact" className="policy-contact__link">Contact our support team →</a>
          </div>

        </div>
      </section>

    </div>
  );
}
