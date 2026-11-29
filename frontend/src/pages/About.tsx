import { Fragment } from "react";
import {
  Info,
  BookOpen,
  GraduationCap,
  Flower2,
  ArrowRight,
  Code2,
  FlaskConical,
} from "lucide-react";

const WORKFLOW_STEPS = [
  "Data Collection",
  "Data Exploration",
  "Preprocessing",
  "Model Training",
  "Evaluation",
  "Prediction",
];

const FRONTEND_TECH = ["React", "TypeScript", "Tailwind CSS", "Recharts"];
const BACKEND_TECH = ["Python", "FastAPI", "scikit-learn", "Pandas", "NumPy"];

function About() {
  return (
    <div className="fade-in space-y-6">
      <div className="page-header">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-500/15 text-blue-400">
            <Info className="w-6 h-6" />
          </div>
          <div>
            <h2>About Iris Intelligence Lab</h2>
            <p>
              An interactive learning workspace for exploring data science and supervised
              classification end-to-end.
            </p>
          </div>
        </div>
      </div>

      {/* 1. About Iris Intelligence Lab */}
      <section className="glass-card p-6 space-y-3">
        <div className="flex items-center gap-2.5">
          <Info className="w-5 h-5 text-blue-400" />
          <h3 className="text-lg font-bold text-slate-100">About Iris Intelligence Lab</h3>
        </div>
        <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
          Iris Intelligence Lab is an interactive educational platform designed to demystify the
          complete machine learning lifecycle. From inspecting raw botanical measurements and
          visualizing feature relationships to training multiple classification algorithms,
          comparing evaluation metrics, and making real-time predictions, the lab turns abstract
          ML concepts into clear, hands-on experimentation.
        </p>
      </section>

      {/* 2. What is Machine Learning? */}
      <section className="glass-card p-6 space-y-3">
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-5 h-5 text-violet-400" />
          <h3 className="text-lg font-bold text-slate-100">What is Machine Learning?</h3>
        </div>
        <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
          Machine learning is a branch of artificial intelligence where computers learn patterns
          directly from data rather than following explicitly programmed rules. Instead of a
          developer writing step-by-step if-else conditions, an algorithm examines many examples
          and builds a mathematical model that captures the relationships within them. Once
          trained, the model can generalize those learned patterns to make accurate decisions or
          predictions on brand-new data.
        </p>
      </section>

      {/* 3. Supervised Learning & Classification */}
      <section className="glass-card p-6 space-y-3">
        <div className="flex items-center gap-2.5">
          <GraduationCap className="w-5 h-5 text-cyan-400" />
          <h3 className="text-lg font-bold text-slate-100">
            Supervised Learning &amp; Classification
          </h3>
        </div>
        <div className="space-y-3 text-slate-300 leading-relaxed text-sm sm:text-base">
          <p>
            <strong className="text-slate-100">Supervised Learning</strong> trains a model using
            labeled examples—meaning every input observation is paired with its known correct
            answer. The algorithm iteratively adjusts its internal parameters to minimize the
            difference between its predictions and those true labels.
          </p>
          <p>
            <strong className="text-slate-100">Classification</strong> is a core type of
            supervised learning where the goal is to assign each observation to one of several
            predefined categories. In this lab, the model uses four flower measurements to classify
            each sample into one of three distinct Iris species.
          </p>
        </div>
      </section>

      {/* 4. The Iris Dataset */}
      <section className="glass-card p-6 space-y-3">
        <div className="flex items-center gap-2.5">
          <Flower2 className="w-5 h-5 text-emerald-400" />
          <h3 className="text-lg font-bold text-slate-100">The Iris Dataset</h3>
        </div>
        <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
          Introduced by British statistician and biologist Ronald Fisher in his landmark 1936 paper,
          the Iris flower dataset is one of the most celebrated benchmark datasets in statistics
          and machine learning. It contains <strong className="text-slate-100">150 samples</strong>{" "}
          drawn equally from <strong className="text-slate-100">3 species</strong> (Iris setosa,
          Iris versicolor, and Iris virginica—50 samples each), measured across{" "}
          <strong className="text-slate-100">4 features</strong> in centimeters: sepal length,
          sepal width, petal length, and petal width.
        </p>
      </section>

      {/* 5. The ML Workflow */}
      <section className="glass-card p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <GraduationCap className="w-5 h-5 text-blue-400" />
          <h3 className="text-lg font-bold text-slate-100">The ML Workflow</h3>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {WORKFLOW_STEPS.map((step, index) => (
            <Fragment key={step}>
              <div className="px-4 py-2.5 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-200 font-semibold text-sm">
                {step}
              </div>
              {index < WORKFLOW_STEPS.length - 1 && (
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
              )}
            </Fragment>
          ))}
        </div>
      </section>

      {/* 6. Technology Stack */}
      <section className="grid-2">
        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Code2 className="w-5 h-5 text-blue-400" />
            <h3 className="text-lg font-bold text-slate-100">Frontend</h3>
          </div>
          <p className="text-slate-400 text-sm">
            Modern, type-safe interface with responsive styling and interactive charts.
          </p>
          <div className="flex flex-wrap gap-2">
            {FRONTEND_TECH.map((item) => (
              <span key={item} className="badge badge-blue">
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <FlaskConical className="w-5 h-5 text-violet-400" />
            <h3 className="text-lg font-bold text-slate-100">Backend</h3>
          </div>
          <p className="text-slate-400 text-sm">
            High-performance REST API powering data processing, training, and inference.
          </p>
          <div className="flex flex-wrap gap-2">
            {BACKEND_TECH.map((item) => (
              <span key={item} className="badge badge-violet">
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Why Model Evaluation Matters */}
      <section className="glass-card p-6 space-y-3">
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-5 h-5 text-amber-400" />
          <h3 className="text-lg font-bold text-slate-100">Why Model Evaluation Matters</h3>
        </div>
        <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
          Training a model is only half the journey—rigorous evaluation reveals whether it truly
          generalizes beyond the data it memorized. Metrics such as accuracy, precision, recall,
          F1-score, confusion matrices, and cross-validation scores expose subtle failure modes
          like class confusion or overfitting, ensuring you choose a reliable model before
          trusting its predictions in real-world scenarios.
        </p>
      </section>
    </div>
  );
}

export default About;
