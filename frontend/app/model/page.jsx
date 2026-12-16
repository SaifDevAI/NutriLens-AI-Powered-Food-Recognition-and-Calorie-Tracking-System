import Link from "next/link";

export default function Model() {
  return (
    <main className="wrap inner">
      <small className="eyebrow">Model guide</small>
      <h2>What can a photo tell us?</h2>
      <p>Our selected EfficientNet model was trained to classify an image into one of 101 food categories. The project selected the label smoothing run with seed 43. The dashboard sends photos to a local FastAPI server. It returns three possible dishes. When the leading confidence is below 50%, you choose the dish manually.</p>
      <h3>Why we ask for grams</h3>
      <p>A photo alone cannot tell us the weight of your serving. The diary multiplies the selected food’s calories per 100 g by your portion in grams and divides by 100. Log sides separately.</p>
      <h3>What accuracy means</h3>
      <p>Classification accuracy measures how often the predicted dish matches the test label. It does not measure calorie accuracy. Our Food-101 evaluation uses saved predictions for 25,250 held-out photos, with 250 examples per class. Precision, recall and F1 give each dish equal weight. The calorie table is unverified.</p>
      <Link className="pill lime" href="/dashboard#scanner">Try the scanner →</Link> <Link className="browse" href="/metrics">View model metrics →</Link>
    </main>
  );
}
