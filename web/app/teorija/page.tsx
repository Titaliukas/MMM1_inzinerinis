import type { Metadata } from "next";
import Image from "next/image";
import { Section } from "@/components/theory/Section";
import { Slideshow } from "@/components/theory/Slideshow";
import { Bars, decimal, ScoreTable } from "@/components/theory/Tables";
import {
  EXAMPLE_NAMES,
  EXAMPLE_ROWS,
  FOREST_SEARCH,
  PHOTO_PROMPTS,
  PHOTO_RESULTS,
  TEST_COMPARISON,
  TREE_SEARCH,
  TREE_VS_FOREST,
} from "@/lib/theoryData";

export const metadata: Metadata = {
  title: "Teorija ir rezultatai",
  description: "Kainos prognozavimo modelio teorija, parametrai ir rezultatai",
};

const PIPELINE = [
  { title: "Duomenys", text: "Vieta, tipas, kambariai, plotai, požymiai" },
  {
    title: "Paruošimas",
    text: "Kategorijos, dvejetainiai požymiai, normavimas",
  },
  { title: "Atsitiktinis miškas", text: "Prognozuoja kainos logaritmą" },
  {
    title: "Nuotraukų pataisa",
    text: "CLIP balai ir Ridge regresija, jei yra nuotraukų",
  },
  { title: "Kaina eurais", text: "Atvirkštinė transformacija: eksponentė" },
];

const PREPARATION = [
  "Pradinis rinkinys „Real Estate Southern Spain 2024“: 12 086 skelbimai.",
  "Pašalinti pasikartojantys skelbimai ir 1 711 ne gyvenamųjų objektų (sklypai, žemė, restoranai, komercinės patalpos).",
  "Išorės ploto neturi apie 68 % objektų: įrašomas 0 ir pridedamas požymis, ar išorės plotas yra.",
  "Iš 226 miestų palikti 25 dažniausi (66 % objektų), kiti sujungti į „kita“. Iš pavadinimo išskirtas tipas, palikti 8 dažniausi.",
  "Požymių sąrašas išskaidytas į dvejetainius požymius, palikti tie, kuriuos turi bent 5 % objektų.",
  "Vidaus ir išorės plotų išskirtys apkerpamos ties Q1 − 1,5·IQR ir Q3 + 1,5·IQR. Kainos išskirtys paliekamos, nes tai tikri prabangūs objektai.",
  "Kaina logaritmuojama, nes jos pasiskirstymas labai asimetriškas. Skaitiniai kintamieji normuojami į intervalą pagal apmokymo imtį.",
  "Atsitiktinis padalijimas: apmokymo 8 244 (80 %), validavimo 1 031 (10 %), testavimo 1 030 (10 %).",
];

const photoRows = (set: string) =>
  PHOTO_RESULTS.filter((row) => row.set === set).map((row) => ({
    ...row,
    cells: [row.model, row.count],
    best: row.model === "Miškas + nuotraukos",
  }));

export default function TheoryPage() {
  return (
    <main lang="lt" className="mx-auto w-full max-w-6xl px-4 py-8 text-xl">
      <header className="mb-5">
        <h1 className="text-4xl font-medium">Modelio teorija ir rezultatai</h1>
        <p className="text-muted">
          Nekilnojamojo turto kainos Pietų Ispanijoje prognozavimas.
        </p>
      </header>

      <Slideshow>
        <Section title="Sistemos eiga">
          <ol className="grid gap-2 md:grid-cols-5">
            {PIPELINE.map((step, index) => (
              <li key={step.title} className="rounded-lg bg-accent-soft p-3">
                <span className="text-base text-muted">{index + 1}</span>
                <p className="font-medium text-accent">{step.title}</p>
                <p className="text-base leading-snug">{step.text}</p>
              </li>
            ))}
          </ol>
          <p>
            Nuotraukos yra tik papildymas: be jų naudojama vien miško prognozė.
          </p>
        </Section>

        <Section title="Duomenų paruošimas">
          <ul className="list-disc space-y-1 pl-5">
            {PREPARATION.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Section>

        <Section title="Sprendimų medis (mūsų realizacija)">
          <p>
            Medis yra klausimų seka, pavyzdžiui, ar vidaus plotas mažesnis už
            slenkstį. Kiekviename mazge parenkamas toks požymis ir riba, kad
            svertinė kainos logaritmo dispersija po padalijimo būtų mažiausia:
          </p>
          <p className="overflow-x-auto rounded-lg border border-line px-3 py-2 text-center font-mono">
            J = Σₖ (nₖ / n) · Var(yₖ) → min
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              Kategoriniams ir dvejetainiams požymiams: po šaką kiekvienai
              reikšmei.
            </li>
            <li>
              Skaitiniams: dvi šakos. Tikrinami vidurio taškai tarp reikšmių, o
              kai reikšmių daug, 10 kvantilių ribų.
            </li>
            <li>
              Augimas stabdomas pasiekus didžiausią gylį (maxDepth), kai mazge
              per mažai objektų (minSamplesSplit, minSamplesLeaf) arba
              padalijimas dispersijos nebemažina.
            </li>
            <li>
              Lapo prognozė yra į jį patekusių apmokymo objektų kainos logaritmo
              vidurkis, paverčiamas atgal į eurus.
            </li>
          </ul>
        </Section>

        <Section title="Atsitiktinis miškas">
          <p>
            Pavienis medis jautrus apmokymo duomenims ir visiems į tą patį lapą
            patekusiems objektams duoda tą pačią kainą. Miškas sudaromas iš
            daugelio skirtingų medžių, o prognozė yra jų vidurkis:
          </p>
          <p className="overflow-x-auto rounded-lg border border-line px-3 py-2 text-center font-mono">
            ŷ = (1 / T) · Σₜ medisₜ(x)
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              Naudojama ta pati mūsų medžio realizacija, per adapterį prijungta
              prie scikit-learn <code>BaggingRegressor</code>.
            </li>
            <li>
              Kiekvienas medis mokomas su bootstrap imtimi (objektai gali
              kartotis).
            </li>
            <li>Kiekvienam medžiui atsitiktinai parenkama pusė požymių.</li>
            <li>
              Vidurkinimas sumažina prognozės dispersiją, t. y. persimokymą.
            </li>
          </ul>
        </Section>

        <Section title="Nuotraukų modelis (CLIP)">
          <p>
            Naudojamas iš anksto apmokytas OpenAI CLIP ViT-B/32. Jo pačių
            nemokėme.
          </p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              Kiekviena nuotrauka paverčiama 512 skaičių vektoriumi; objekto
              vektoriai normuojami ir suvidurkinami.
            </li>
            <li>
              Vektorius palyginamas su penkiomis teigiamos ir neigiamos
              tekstinės užklausos poromis. Gaunami penki balai.
            </li>
            <li>
              Ridge regresija iš šių balų prognozuoja miško paklaidą (tikra
              reikšmė minus prognozė), skaičiuotą su OOB prognozėmis. Mokyta su
              7 831 objektu.
            </li>
            <li>
              Pataisa apribojama paklaidų 5–95 procentilių intervalu ir
              pridedama prie miško prognozės.
            </li>
          </ol>
        </Section>

        <Section title="CLIP: užklausos ir koeficientai">
          <div className="overflow-x-auto">
            <table className="data-table">
              <caption className="mb-1 text-left text-base text-muted">
                Užklausų poros ir Ridge koeficientai (standartizuoti požymiai)
              </caption>
              <thead>
                <tr>
                  <th scope="col">Požymis</th>
                  <th scope="col">Teigiama užklausa</th>
                  <th scope="col">Neigiama užklausa</th>
                  <th scope="col">Koeficientas</th>
                </tr>
              </thead>
              <tbody>
                {PHOTO_PROMPTS.map((prompt) => (
                  <tr key={prompt.name}>
                    <th scope="row">{prompt.name}</th>
                    <td lang="en">{prompt.positive}</td>
                    <td lang="en">{prompt.negative}</td>
                    <td>{decimal(prompt.weight, 4)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>Didžiausią įtaką pataisai turi prabangos balas.</p>
        </Section>

        <Section title="Parametrų parinkimas: sprendimų medis">
          <p>
            Parametrai parinkti pagal mažiausią MSE validavimo imtyje. Geriausia
            eilutė paryškinta.
          </p>
          <ScoreTable
            caption="Sprendimų medis: 5 rinkiniai (maxDepth / minSamplesSplit / minSamplesLeaf), validavimo imtis"
            columns={["Parametrai", "Apmokymo MAPE, %"]}
            rows={TREE_SEARCH.map((row) => ({
              ...row,
              cells: [row.params, decimal(row.trainMape)],
            }))}
          />
          <p>
            Rinkinys 5 / 2 / 1 apmokymo imtyje tikslesnis (29,79 %) nei
            validavimo (39,10 %): tai persimokymas. Didesnis minSamplesSplit jį
            sumažina.
          </p>
        </Section>

        <Section title="Parametrų parinkimas: atsitiktinis miškas">
          <ScoreTable
            caption="Atsitiktinis miškas: 5 geriausi iš 27 derinių (medžiai / maxDepth / minSamplesLeaf), validavimo imtis"
            columns={["Parametrai"]}
            rows={FOREST_SEARCH.map((row) => ({ ...row, cells: [row.params] }))}
          />
          <p>
            Išbandyta: medžių 5, 10, 15; gylis 5, 7, 9; mažiausiai objektų lape
            2, 5, 10.
          </p>
        </Section>

        <Section title="Medis prieš mišką">
          <ScoreTable
            caption="Geriausias medis (5 / 30 / 2) ir geriausias miškas (15 / 9 / 5)"
            columns={["Imtis", "Modelis"]}
            rows={TREE_VS_FOREST.map((row) => ({
              ...row,
              cells: [row.set, row.model],
              best: row.model === "Atsitiktinis miškas",
            }))}
          />
        </Section>

        <Section title="Medis prieš mišką: testavimo imtis">
          <div className="grid gap-5 md:grid-cols-2">
            <Bars
              title="Testavimo MAPE (mažiau geriau)"
              max={45}
              format={(value) => `${decimal(value, 1)} %`}
              items={TEST_COMPARISON.map((row) => ({
                label: row.model,
                value: row.mape,
              }))}
            />
            <Bars
              title="Testavimo R² (daugiau geriau)"
              max={1}
              format={(value) => decimal(value)}
              items={TEST_COMPARISON.map((row) => ({
                label: row.model,
                value: row.r2,
              }))}
            />
          </div>
          <p>
            Miškas testavimo imtyje vidutinę procentinę paklaidą sumažina nuo
            38,65 % iki 29,18 %, o vidutinę absoliučią – maždaug 58 500 €. R²
            abiejų modelių panašus (0,63).
          </p>
        </Section>

        <Section title="Medis prieš mišką: prognozės">
          <figure>
            <Image
              src="/teorija/scatter.png"
              alt="Testavimo imties prognozės prieš tikrą kainą: sprendimų medis ir atsitiktinis miškas"
              width={1190}
              height={495}
              className="h-auto w-full rounded-lg bg-white"
            />
            <figcaption className="mt-1 text-base text-muted">
              Testavimo imtis: prognozė prieš tikrą kainą (logaritminė skalė).
              Medžio taškai susirenka į horizontalias linijas, nes vienas lapas
              duoda vieną kainą.
            </figcaption>
          </figure>
        </Section>

        <Section title="Rezultatai su nuotraukomis: validavimas">
          <ScoreTable
            caption="Validavimo imtis"
            columns={["Modelis", "Objektų"]}
            rows={photoRows("Validavimo")}
          />
        </Section>

        <Section title="Rezultatai su nuotraukomis: testavimas">
          <ScoreTable
            caption="Testavimo imtis"
            columns={["Modelis", "Objektų"]}
            rows={photoRows("Testavimo")}
          />
          <p>
            Su nuotraukų pataisa testavimo MAPE sumažėja nuo 29,18 % iki 26,44
            %, o R² padidėja nuo 0,63 iki 0,74.
          </p>
          <p className="text-muted">
            „Medis + nuotraukos“ su kitomis eilutėmis tiesiogiai nelygintinas:
            šio varianto bazinis medis mokomas tik su objektais be nuotraukų, o
            tokių apmokymo imtyje liko tik 410.
          </p>
        </Section>

        <Section title="Prognozių pavyzdžiai">
          <div className="overflow-x-auto">
            <table className="data-table">
              <caption className="mb-1 text-left text-base text-muted">
                Du testavimo imties objektai ir butas Kaune (domoplius.lt)
              </caption>
              <thead>
                <tr>
                  <th scope="col">Rodiklis</th>
                  {EXAMPLE_NAMES.map((name) => (
                    <th key={name} scope="col">
                      {name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {EXAMPLE_ROWS.map((row) => (
                  <tr key={row.label} data-best={row.best || undefined}>
                    <th scope="row">{row.label}</th>
                    {row.values.map((value, index) => (
                      <td key={EXAMPLE_NAMES[index]}>{value}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Nuotraukos padėjo tik kotedžui (19,3 % → 1,4 %). Kaunas – už mokymo
            srities ribų.
          </p>
        </Section>
      </Slideshow>
    </main>
  );
}
