import type { Metadata } from "next";
import Link from "next/link";
import { getServices } from "@/lib/content";
import { PageIntro } from "@/components/site";
import { ContentText, T } from "@/components/language";
import { MotionReveal } from "@/components/motion";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "الخدمات", description: "استراتيجية وهوية وإبداع وحملات وتجارب رقمية." };

export default async function Services() {
  const services = await getServices();
  return <>
    <PageIntro kicker="من الاستراتيجية إلى التنفيذ" title="مهارات إبداعية، لأفكار جريئة." description="استكشف ما نقدمه، ثم اختر الخدمة الأقرب إلى احتياج مشروعك." english={{ kicker: "From strategy to execution", title: "Creative skills for bold ideas.", description: "Explore what we offer, then choose the service closest to your project." }} />
    <section className="content-wrap page-section" id="content">
      <div className="section-head"><div><div className="eyebrow"><T ar="اكتشف خدماتنا" en="Explore our services" /></div><h2><T ar={<>اختر ما تحتاجه،<br />ثم دعنا نكمل الطريق.</>} en={<>Choose what you need,<br />then let’s take it from there.</>} /></h2></div><p><T ar="طريقة عرض أبسط، تفاصيل أوضح، وخطوة مباشرة نحو طلب الخدمة." en="A clearer presentation, useful details, and a direct path to request the service." /></p></div>
      <div className="service-stack">
        {services.slice(0, 4).map((service, index) => <MotionReveal key={service.id}>
          <article className="service-block">
            <div className="service-block-head">
              <span className="service-block-number" aria-hidden="true">{index + 1}</span>
              <h2><ContentText ar={service.title} en={service.title_en} /></h2>
            </div>
            <div className="service-block-body">
              <p className="service-block-lead"><ContentText ar={service.description} en={service.description_en} /></p>
              {!!service.items?.length && <ul className="service-block-list">{service.items.map(item => <li key={item}><ContentText ar={item} /></li>)}</ul>}
              <Link className="text-link" href={service.cta_url || `/contact?service=${encodeURIComponent(service.title)}`}><T ar={service.cta_label_ar || "اطلب هذه الخدمة ↙"} en={service.cta_label_en || "Request this service ↙"} /></Link>
            </div>
          </article>
        </MotionReveal>)}
      </div>
    </section>
  </>;
}
