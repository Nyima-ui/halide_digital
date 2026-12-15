import "./App.css";
import Hero from "./components/hero/Hero";
import About from "./components/about/About";
import Work from "./components/work/Work";
import Services from "./components/expertise/Services";
import Process from "./components/process/Process";

function App() {
  return (
    <>
      <Hero />
      <About />
      <Work />
      <Services />
      <Process />
      <div style={{ height: "400px", backgroundColor: "pink" }}></div>
    </>
  );
}

export default App;
