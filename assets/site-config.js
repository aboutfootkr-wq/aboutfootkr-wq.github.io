/* ==========================================================================
   ABOUT FOOT — site configuration (edit only this file to connect services)
   ==========================================================================

   1) leadFormEndpoint
      POST endpoint that receives inquiry / event form submissions.
      Leave "" until a real receiver is connected.
      - While "", the popup does NOT fake a completed submission: it shows the
        written message with a copy button and tel:/mailto: links instead.
      - Examples: Formspree ("https://formspree.io/f/xxxxxxx"),
        a Google Apps Script Web App URL ("https://script.google.com/macros/s/.../exec").
        (Google Sheet + Apps Script: see the handoff report for the 5-minute setup.)

   2) pixels
      Retargeting / analytics IDs. Nothing is loaded unless the visitor chooses
      "맞춤형 광고·분석 쿠키 허용" in the cookie banner.
      Never place test IDs or placeholder IDs here — keep "" when not connected.

      metaPixelId        Meta / Instagram Pixel ID (e.g. "123456789012345")
      ga4MeasurementId   Google Analytics 4 measurement ID ("G-XXXXXXXXXX")
      googleAdsId        Google Ads remarketing / conversion ID ("AW-XXXXXXXXX")
      kakaoPixelId       Kakao Moment pixel ID
      naverPixelId       Naver Premium Log Analytics site ID (wcs_add["wa"])
   ========================================================================== */
window.ABOUTFOOT_CONFIG = {
  brand: "어바웃풋 (About Foot)",
  phone: "055-256-7396",
  phoneIntl: "+82552567396",
  email: "aboutfoot.kr@gmail.com",
  leadFormEndpoint: "",
  pixels: {
    metaPixelId: "",
    ga4MeasurementId: "",
    googleAdsId: "",
    kakaoPixelId: "",
    naverPixelId: ""
  }
};
