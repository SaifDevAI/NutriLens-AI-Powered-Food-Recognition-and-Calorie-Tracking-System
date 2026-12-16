import Link from "next/link";
import FoodSearch from "../components/FoodSearch";
import Portion from "../components/Portion";
import foods from "../data/foods.json";

export default function Home() {
  return (
    <main className="home">
      <section className="wrap hero">
        <div>
          <h1>Know your<br /><em>calories.</em></h1>
          <p>Explore 101 foods, adjust your portion and keep a daily meal diary. See how each bite adds up.</p>
          <div className="actions">
            <Link className="pill lime" href="/diary">Log a meal <span>→</span></Link>
            <Link className="pill outline" href="/model">Explore the AI</Link>
          </div>
        </div>
        <div className="preview">
          <img src="/salmon.png" alt="Grilled salmon with avocado and fresh salad" />
          <div className="frame" aria-hidden="true"><i /><i /><i /><i /></div>
          <div className="label"><b>✓</b> Grilled salmon</div>
          <div className="result">
            <small>Sample portion · 175 g</small>
            <strong>364 <em>kcal</em></strong>
            Salmon only
          </div>
        </div>
      </section>
      <section id="how">
        <div className="wrap">
          <h2>How it <em>works</em></h2>
          <div className="steps">
            <article><b>01</b><h3>Find your food</h3><p>Search by name or choose a dish from the library.</p></article>
            <article><b>02</b><h3>Adjust the portion</h3><p>Enter the weight in grams to see a calorie estimate.</p></article>
            <article><b>03</b><h3>Log your meal</h3><p>Add it to your diary to update your daily total.</p></article>
          </div>
        </div>
      </section>
      <section className="wrap picks">
        <div className="libraryHead">
          <h2>Food <em>library</em></h2>
          <FoodSearch />
        </div>
        <div className="dishes">
          {["Pancakes", "Sushi", "Pizza"].map(name => {
            const food = foods.find(item => item.name === name);
            return (
              <Link key={name} href={"/diary/" + foods.indexOf(food)}>
                <div className={"photo " + name} />
                <div className="dishInfo">
                  <div>
                    <h3>{name}</h3>
                    {food.grams} g serving · {Math.round(food.grams * food.kcal / 100)} kcal
                  </div>
                  <span aria-hidden="true">↗</span>
                </div>
              </Link>
            );
          })}
        </div>
        <div className="libraryFoot">
          <small>Calorie estimates are unverified.</small>
          <Link href="/foods">Browse all {foods.length} foods →</Link>
        </div>
      </section>
      <Portion />
      <section className="wrap notes">
        <h2>Diary questions</h2>
        <div>
          <h3>Can I change a meal later?</h3>
          <p>Yes. Open My diary, select Edit beside a meal and change the food or weight. Saving updates the total for that day.</p>
          <h3>Where are my meals stored?</h3>
          <p>Your diary is saved in MongoDB under your account. Sign in to view your meals.</p>
          <h3>Can I log a meal from a photo?</h3>
          <p>Yes. Open the <Link className="browse" href="/dashboard#scanner">food scanner</Link>, check the suggested dish and adjust the portion in grams before logging.</p>
          <Link className="browse" href="/model">How the model works →</Link>
        </div>
      </section>
      <footer><div className="wrap measure"><strong>NutriLens</strong><Link href="/diary#log">Open my diary ↑</Link></div></footer>
    </main>
  );
}
