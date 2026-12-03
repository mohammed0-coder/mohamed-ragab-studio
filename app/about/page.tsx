import type { Metadata } from "next";
import { PageIntro } from "@/components/site";
import { T } from "@/components/language";
import { AboutAccordion } from "@/components/about-accordion";
import { MotionReveal } from "@/components/motion";
import { getCmsPage } from "@/lib/cms";
import { createPublicClient } from "@/lib/supabase/public";
import type { TeamMember } from "@/lib/types";
import type { CSSProperties } from "react";

export const metadata: Metadata = { title: "من نحن", description: "Mohamed Ragab Studio — استوديو إبداعي للهوية والتصميم والتجارب الرقمية." };

export default async function About() {
  const [cms, db] = await Promise.all([getCmsPage("about"), Promise.resolve(createPublicClient())]);
  const { data } = db ? await db.from("team_members").select("*").eq("visible", true).order("sort_order").order("created_at") : { data: null };
  const team = ((data || []) as TeamMember[]).filter(person => person.name_ar && person.role_ar);
  const overview = [
    { id: "strategy", titleAr: cms.strategy_title_ar, titleEn: cms.strategy_title_en, bodyAr: cms.strategy_body_ar, bodyEn: cms.strategy_body_en },
    { id: "creative", titleAr: cms.creative_title_ar, titleEn: cms.creative_title_en, bodyAr: cms.creative_body_ar, bodyEn: cms.creative_body_en },
    { id: "technology", titleAr: cms.technology_title_ar, titleEn: cms.technology_title_en, bodyAr: cms.technology_body_ar, bodyEn: cms.technology_body_en },
  ];
  return <>
    <PageIntro kicker={cms.kicker_ar} title={cms.title_ar} description={cms.description_ar} english={{ kicker: cms.kicker_en, title: cms.title_en, description: cms.description_en }} />
    <div className="about-band" aria-hidden="true" style={cms.about_image_url ? { "--about-band-image": `url(${cms.about_image_url})` } as CSSProperties : undefined}><span className="about-band-notch" /></div>
    <section className="content-wrap page-section about-v12" id="content">
      <MotionReveal>
        <div className="about-split">
          <span className="eyebrow about-split-label"><T ar="من نحن" en="About" /></span>
          <h2 className="about-split-title"><T ar="حكايتنا" en="Our story" /></h2>
          <div className="about-split-body">
            <p className="about-lead"><T ar={cms.description_ar} en={cms.description_en} /></p>
            <p className="about-lead"><T ar={cms.idea_title_ar} en={cms.idea_title_en} /></p>
          </div>
        </div>
      </MotionReveal>
      <MotionReveal>
        <div className="about-split">
          <span className="eyebrow about-split-label"><T ar="قيمنا" en="Values" /></span>
          <h2 className="about-split-title"><T ar="نظرة عامة" en="Overview" /></h2>
          <div className="about-split-body"><AboutAccordion items={overview} /></div>
        </div>
      </MotionReveal>
      <div className="about-v11-people">
        <div className="section-head"><div><span className="eyebrow"><T ar={cms.team_label_ar} en={cms.team_label_en} /></span><h2><T ar={cms.team_title_ar} en={cms.team_title_en} /></h2></div><p><T ar={cms.team_intro_ar} en={cms.team_intro_en} /></p></div>
        {team.length ? <div className="team-grid">{team.map(person => <article className="team-card team-card-v10" key={person.id}><div className="team-photo-wrap">{person.image_url ? <img className="team-photo" src={person.image_url} alt={person.name_ar} loading="lazy" /> : <div className="team-photo team-photo-fallback" aria-label={person.name_ar}>{person.name_ar.slice(0, 1)}</div>}</div><div className="team-card-copy"><span className="team-role"><T ar={person.role_ar} en={person.role_en} /></span><h3><T ar={person.name_ar} en={person.name_en} /></h3><p><T ar={person.bio_ar} en={person.bio_en} /></p></div></article>)}</div> : null}
      </div>
      <div className="about-v11-close"><span className="eyebrow"><T ar={cms.close_label_ar} en={cms.close_label_en} /></span><p><T ar={cms.close_body_ar} en={cms.close_body_en} /></p></div>
    </section>
  </>;
}
