import { useState } from "react";
import Layout from "./components/Layout";
import About from "./pages/About";
import DataVisualization from "./pages/DataVisualization";
import DatasetExplorer from "./pages/DatasetExplorer";
import FlowerPrediction from "./pages/FlowerPrediction";
import ModelEvaluation from "./pages/ModelEvaluation";
import ModelExplainability from "./pages/ModelExplainability";
import ModelTraining from "./pages/ModelTraining";
import Overview from "./pages/Overview";
import type { Page } from "./types";

function App() {
  const [activePage, setActivePage] = useState<Page>("overview");

  const renderPage = () => {
    switch (activePage) {
      case "overview":
        return <Overview onNavigate={setActivePage} />;
      case "dataset":
        return <DatasetExplorer />;
      case "visualization":
        return <DataVisualization />;
      case "training":
        return <ModelTraining />;
      case "evaluation":
        return <ModelEvaluation />;
      case "prediction":
        return <FlowerPrediction />;
      case "explainability":
        return <ModelExplainability />;
      case "about":
        return <About />;
      default:
        return <Overview onNavigate={setActivePage} />;
    }
  };

  return (
    <Layout activePage={activePage} onNavigate={setActivePage}>
      {renderPage()}
    </Layout>
  );
}

export default App;
