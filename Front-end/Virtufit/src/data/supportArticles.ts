export type SupportTopic = 'privacy' | 'biometric' | 'drape' | 'qr' | 'sizing';

export interface SupportArticle {
  title: string;
  body: string;
}

/** Text for the footer help pop-up. The titles are also the footer link labels. */
export const SUPPORT_ARTICLES: Record<SupportTopic, SupportArticle> = {
  privacy: {
    title: 'Your photos stay local',
    body: "Everything is drawn on your device using your browser's canvas. When you upload a photo, nothing is sent to a server.",
  },
  biometric: {
    title: 'No face or body data',
    body: "VirtuFit doesn't scan your face, measure your body or keep your photos anywhere except your own browser. You can delete a saved look or clear your photo whenever you like.",
  },
  drape: {
    title: 'How 2D draping works',
    body: 'Each garment is a flat 2D shape that you can resize and move with the Size and Height sliders. That makes it easy to compare colors, sleeve lengths and layers without stretching your photo.',
  },
  qr: {
    title: 'Phone QR upload',
    body: 'Open the Phone QR tab in the studio and scan the code with your phone. Take or pick a photo there. It is shrunk to a 640px JPEG and sent straight back to your studio.',
  },
  sizing: {
    title: 'Size and height',
    body: 'Use Size (80% to 125%) to match the width of your shoulders, and Height (-15% to +15%) to line up the collar and the trouser waist with your photo.',
  },
};
