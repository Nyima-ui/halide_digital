import "./App.css";
import Hero from "./components/hero/Hero";
import About from "./components/about/About";
import Work from "./components/work/Work";
import Services from "./components/expertise/Services";
import Process from "./components/process/Process";
import Testimonial from "./components/testimonial/Testimonial";
import Faq from "./components/faq/Faq";

function App() {
  return (
    <>
      <Hero />
      <About />
      <Work />
      <Services />
      <Process />
      <Testimonial />
      <Faq />
      <div style={{ height: "400px", backgroundColor: "pink" }}></div>
    </>
  );
}

export default App;
