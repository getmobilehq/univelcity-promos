// Testimonial / story
function Testimonial() {
  return (
    <section className="uv-testimonial">
      <div className="uv-testimonial__inner">
        <div className="uv-eyebrow uv-testimonial__eyebrow">Cohort 09 · graduated</div>
        <blockquote className="uv-testimonial__quote">
          "I came in writing my first JavaScript. Fourteen weeks later I was<br/>
          shipping production React at a fintech in Lagos."
        </blockquote>
        <div className="uv-testimonial__byline">
          <div className="uv-testimonial__avatar" style={{background: 'linear-gradient(135deg, #60C26A, #002859)'}}>AO</div>
          <div>
            <div className="uv-testimonial__name">Adaeze Okonkwo</div>
            <div className="uv-caption">Frontend Engineer · Kuda</div>
          </div>
        </div>
      </div>
    </section>
  );
}

window.UvTestimonial = Testimonial;
