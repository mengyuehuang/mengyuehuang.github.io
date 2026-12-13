---
layout: home
permalink: /
title: Mengyue Huang — Data Scientist
description: Data scientist and ML engineer building reliable models, thoughtful analytics, and useful data products.
---

<a class="skip-link" href="#work">Skip to selected work</a>

<header class="site-header" data-header>
  <a class="wordmark" href="#top" aria-label="Mengyue Huang, home">MH<span>.</span></a>
  <nav aria-label="Primary navigation">
    <a href="#work">Work</a>
    <a href="#experience">Experience</a>
    <a href="{{ '/blog/' | relative_url }}">Blog</a>
    <a href="#about">About</a>
  </nav>
  <a class="header-cta" href="mailto:{{ site.author.email }}">Open to roles <span>↗</span></a>
</header>

<main id="top">
  <section class="hero" aria-labelledby="hero-title">
    <div class="hero-copy reveal">
      <p class="eyebrow">Data Scientist · Philadelphia</p>
      <h1 id="hero-title">Mengyue <em>Huang</em></h1>
      <p class="hero-intro">I build machine learning models and data tools at Penn.</p>
      <div class="hero-actions">
        <a class="button button-primary" href="#work">View work <span>↓</span></a>
        <a class="text-link" href="mailto:{{ site.author.email }}">Email me <span>↗</span></a>
      </div>
    </div>
  </section>

  <section class="work section" id="work" aria-labelledby="work-title">
    <div class="section-heading reveal">
      <div><h2 id="work-title">Selected work</h2></div>
    </div>

    <div class="project-filters reveal" role="group" aria-label="Filter projects">
      <button class="active" type="button" data-filter="all">All</button>
      <button type="button" data-filter="ml">Machine Learning</button>
      <button type="button" data-filter="analytics">Analytics</button>
      <button type="button" data-filter="research">Research</button>
    </div>

    <div class="project-grid">
      <a class="project-card project-featured reveal" data-category="ml" href="{{ '/projects/1-hotel-bookings' | relative_url }}">
        <div class="project-image project-image-hotel"><div class="mini-chart"><i></i><i></i><i></i><i></i><i></i></div><span>IHG</span><small>cancellation prediction</small></div>
        <div class="project-body"><h3>IHG hotel cancellation analysis</h3><p>Compared neural networks, XGBoost and logistic regression to predict hotel cancellations.</p><span class="project-link">View case study ↗</span></div>
      </a>
      <a class="project-card project-wide reveal" data-category="analytics" href="{{ '/projects/students-acohol-consumption' | relative_url }}">
        <div class="project-image project-image-photo"><img src="{{ '/assets/pngs/gummy.jpg' | relative_url }}" alt="Colorful gummy bears used as the project cover" loading="lazy"><span>Analytics</span></div>
        <div class="project-body"><h3>Students’ alcohol consumption</h3><p>Explored weekend drinking patterns with interactive Altair charts.</p><span class="project-link">View project ↗</span></div>
      </a>
      <a class="project-card project-wide reveal" data-category="ml analytics" href="{{ '/projects/amazon' | relative_url }}">
        <div class="project-image project-image-photo"><img src="{{ '/assets/pngs/fixing.jpg' | relative_url }}" alt="ReviewLens Amazon product analytics project cover" loading="lazy"><span>Full-stack analytics</span></div>
        <div class="project-body"><h3>ReviewLens: Amazon product discovery</h3><p>Built a product discovery tool using 13.18M reviews and 2.04M products.</p><span class="project-link">View project ↗</span></div>
      </a>
      <a class="project-card project-wide reveal" data-category="ml research" href="https://doi.org/10.3390/s24154955">
        <div class="project-image project-image-taipei"><div class="map-grid"></div><span>2024</span><small>peer-reviewed publication</small></div>
        <div class="project-body"><h3>Tai Chi expertise classification</h3><p>Classified Tai Chi expertise using movement data. Published in <em>Sensors</em>.</p><span class="project-link">Read publication ↗</span></div>
      </a>
      <a class="project-card project-wide reveal" data-category="ml research" href="{{ '/projects/shopping-app-review-classification' | relative_url }}">
        <div class="project-image project-image-photo"><img src="{{ '/assets/pngs/shopping-app-classification/cover.svg' | relative_url }}" alt="Shopping app review classification pipeline" loading="lazy"><span>NLP · 11 classes</span></div>
        <div class="project-body"><h3>Shopping app classification from reviews</h3><p>Compared seven Transformers on 630K reviews. DeBERTa-v3 reached 0.7725 Macro-F1.</p><span class="project-link">View project ↗</span></div>
      </a>
    </div>
    <a class="all-work reveal" href="{{ '/projects/' | relative_url }}">See the full project archive <span>↗</span></a>
  </section>

  <section class="experience section" id="experience" aria-labelledby="experience-title">
    <div class="section-heading reveal"><div><h2 id="experience-title">Experience</h2></div></div>
    <div class="timeline">
      <article class="timeline-row reveal"><p>2024—2026</p><div><h3>University of Pennsylvania</h3><span>MSE, Data Science · GPA 3.80/4.00</span></div><p>Graduate study in modern machine learning, scalable systems, and applied statistics.</p></article>
      <article class="timeline-row reveal"><p>Apr 2023—Aug 2024</p><div><h3>Mobility &amp; Fall Prevention Research Laboratory</h3><span>Data Science Researcher · Champaign, IL</span></div><p>Built a reproducible Python/MNE EEG connectivity pipeline and wearable-signal feature framework, improving research turnaround by 5× and reaching ~90% classification accuracy.</p></article>
      <article class="timeline-row reveal"><p>Jun—Jul 2023</p><div><h3>Feisuan Software Technology</h3><span>Data Scientist Intern · Shenzhen, CN</span></div><p>Built gradient-boosted models for personal-loan risk and tracked precision, recall, AUC (0.84), Gini coefficient, and false approval rate against underwriting thresholds.</p></article>
      <article class="timeline-row reveal"><p>Sep 2022—Feb 2023</p><div><h3>Center for Health Informatics Mobilizing Experts in Illinois</h3><span>Data Science Researcher · Champaign, IL</span></div><p>Used analytical SQL and Census-linked ICD-10 data to study mortality disparities across 10+ years and 15 geographic segments.</p></article>
      <article class="timeline-row reveal"><p>2020—2024</p><div><h3>University of Illinois Urbana-Champaign</h3><span>BS, Information Sciences + Data Science · GPA 3.90/4.00</span></div><p>Dean’s List; course assistant for Data Science Exploration and vice president of the Data Science Club.</p></article>
    </div>
  </section>

  <section class="about section" id="about" aria-labelledby="about-title">
    <div class="about-main reveal"><h2 id="about-title">About me</h2><p>My work spans EEG research, credit risk and consumer behavior. I like building tools that help people explore the evidence behind a prediction.</p></div>
    <div class="toolkit reveal"><figure class="snow"><img src="{{ '/assets/pngs/cover.jpg' | relative_url }}" alt="Mengyue snowboarding on a winter mountain" loading="lazy"><figcaption>Off the clock: usually outside, occasionally upright.</figcaption></figure><p class="eyebrow">Toolkit</p><div class="skill-list"><span>Python</span><span>SQL</span><span>PyTorch</span><span>scikit-learn</span><span>R</span></div></div>
  </section>

  <section class="journal-preview section" aria-labelledby="journal-title">
    <div class="section-heading reveal">
      <div><h2 id="journal-title">Notes</h2></div>
    </div>
    <div class="journal-grid">
      {% for post in site.posts limit:2 %}
      <a class="journal-card reveal" href="{{ post.url | relative_url }}">
        <p class="eyebrow">{{ post.tags | slice: 0, 2 | join: ' · ' }}</p>
        <h3>{{ post.title }}</h3>
        <span>{{ post.date | date: '%b %Y' }} · Read note ↗</span>
      </a>
      {% endfor %}
    </div>
    <a class="all-work reveal" href="{{ '/blog/' | relative_url }}">Visit the full blog <span>↗</span></a>
  </section>

  <section class="contact section reveal">
    <h2>Get in touch</h2>
    <a href="mailto:{{ site.author.email }}">{{ site.author.email }} <span>↗</span></a>
  </section>
</main>

<footer class="portfolio-footer">
  <p>© <span data-year></span> Mengyue Huang</p>
  <div><a href="https://www.linkedin.com/in/{{ site.author.linkedin }}">LinkedIn ↗</a><a href="https://github.com/{{ site.author.github }}">GitHub ↗</a></div>
  <button type="button" data-to-top>Back to top ↑</button>
</footer>
