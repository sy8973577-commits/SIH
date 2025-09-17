import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck, BarChart, HeartPulse, Lock, Leaf, Tractor, Lightbulb, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const features = [
  {
    title: "Personalized Dashboard",
    description: "Get a real-time overview of your farm's health and operations, tailored to your specific needs.",
    icon: BarChart,
  },
  {
    title: "Secure Livestock Tracking",
    description: "Monitor individual animal health, vaccinations, and movements with robust data security.",
    icon: HeartPulse,
  },
  {
    title: "Farm Health Analytics",
    description: "Gain deep insights from your farm data to make informed decisions and optimize productivity.",
    icon: Lightbulb,
  },
  {
    title: "Data Privacy Guaranteed",
    description: "Your farm's data is yours alone. We ensure it's kept private, secure, and compliant.",
    icon: Lock,
  },
  {
    title: "Biosecurity Protocols",
    description: "Implement and manage robust biosecurity protocols to prevent disease outbreaks and protect your livestock.",
    icon: ShieldCheck,
  },
  {
    title: "Community & Support",
    description: "Connect with a network of farmers and experts, share knowledge, and get support.",
    icon: Users,
  },
];

export default function LandingPage() {
  const [currentFeatureIndex, setCurrentFeatureIndex] = useState(0);

  const handleNextFeature = () => {
    setCurrentFeatureIndex((prevIndex) => (prevIndex + 1) % features.length);
  };

  const handlePrevFeature = () => {
    setCurrentFeatureIndex((prevIndex) => (prevIndex - 1 + features.length) % features.length);
  };

  const featureVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      x: direction < 0 ? 1000 : -1000,
      opacity: 0,
    }),
  };

  return (
    <div className="bg-background text-foreground min-h-screen flex flex-col">
      {/* Header */}
      <motion.header 
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="container mx-auto px-4 py-6 flex justify-between items-center z-10"
      >
        <div className="flex items-center space-x-2">
          <ShieldCheck className="w-8 h-8 text-primary" />
          <h1 className="text-2xl font-bold">BioSecure Farm</h1>
        </div>
        <nav className="hidden md:flex items-center space-x-6">
          <a href="#about" className="hover:text-primary transition-colors duration-300">About</a>
          <a href="#features" className="hover:text-primary transition-colors duration-300">Features</a>
          <a href="#contact" className="hover:text-primary transition-colors duration-300">Contact</a>
        </nav>
        <div className="flex items-center space-x-2">
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button asChild variant="ghost">
              <Link to="/login">Login</Link>
            </Button>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button asChild>
              <Link to="/register">Register</Link>
            </Button>
          </motion.div>
        </div>
      </motion.header>

      {/* Hero Section */}
      <motion.main 
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="flex-1 container mx-auto px-4 text-center py-20 flex flex-col justify-center items-center relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-green-50 to-blue-50 opacity-50 -z-10"></div>
        <motion.h2 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-5xl md:text-6xl font-extrabold text-primary-dark mb-4 leading-tight"
        >
          BioSecure Farm: <br className="sm:hidden"/>Smart, Secure, Sustainable Agriculture
        </motion.h2>
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="text-lg md:text-xl text-muted-foreground max-w-4xl mx-auto mb-8"
        >
          Empowering farmers with cutting-edge tools and insights to protect livestock, enhance biosecurity, and cultivate a sustainable future.
        </motion.p>
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.8 }}
          className="flex space-x-4"
        >
          <Button asChild size="lg" className="shadow-lg hover:shadow-xl transition-all duration-300">
            <Link to="/register">Get Started Free</Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="shadow-lg hover:shadow-xl transition-all duration-300">
            <Link to="/login">Learn More</Link>
          </Button>
        </motion.div>
      </motion.main>

      {/* About Section */}
      <section id="about" className="bg-secondary py-20">
        <div className="container mx-auto px-4 grid md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ x: -100, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.8 }}
          >
            <h3 className="text-4xl font-bold mb-4">What is BioSecure Farm?</h3>
            <p className="text-muted-foreground text-lg leading-relaxed">
              BioSecure Farm is a comprehensive digital platform designed to revolutionize modern agriculture. We address critical challenges such as disease prevention, operational efficiency, and data-driven decision-making. Our system provides real-time monitoring of livestock health, automates biosecurity protocols, and offers advanced analytics to optimize farm productivity and ensure the well-being of your animals.
            </p>
            <p className="text-muted-foreground text-lg leading-relaxed mt-4">
              We believe in empowering farmers with technology that is both powerful and easy to use, helping you mitigate risks, prevent costly outbreaks, and secure a prosperous future for your farm. Join us in building a more resilient and sustainable agricultural ecosystem.
            </p>
          </motion.div>
          <motion.div
            initial={{ x: 100, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative w-full h-64 md:h-96 bg-gradient-to-br from-green-100 to-blue-100 rounded-lg shadow-xl flex items-center justify-center"
          >
            <Tractor className="w-32 h-32 text-primary-dark opacity-20" />
            <Leaf className="w-24 h-24 text-green-600 opacity-30 absolute top-4 left-4" />
            <ShieldCheck className="w-20 h-20 text-blue-600 opacity-30 absolute bottom-4 right-4" />
          </motion.div>
        </div>
      </section>

      {/* Features Section - Carousel */}
      <section id="features" className="py-20 bg-background">
        <div className="container mx-auto px-4 text-center">
          <motion.h3 
            initial={{ opacity: 0, y: -50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
            className="text-4xl font-bold mb-12"
          >
            Features That Transform Your Farm
          </motion.h3>
          
          <div className="relative flex items-center justify-center w-full max-w-3xl mx-auto">
            <motion.div
              key={currentFeatureIndex}
              variants={featureVariants}
              initial="enter"
              animate="center"
              exit="exit"
              custom={currentFeatureIndex}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="absolute w-full"
            >
              <Card className="p-8 shadow-2xl border-0 bg-card/80 backdrop-blur-sm">
                <CardHeader className="flex flex-col items-center justify-center space-y-4 pb-4">
                  <motion.div 
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.2, duration: 0.5 }}
                    className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary"
                  >
                    {React.createElement(features[currentFeatureIndex].icon, { className: "w-8 h-8" })}
                  </motion.div>
                  <CardTitle className="text-2xl font-bold">{features[currentFeatureIndex].title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-lg leading-relaxed">
                    {features[currentFeatureIndex].description}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <div className="flex justify-between mt-64 max-w-3xl mx-auto">
            <Button onClick={handlePrevFeature} variant="outline" size="lg">
              Previous
            </Button>
            <Button onClick={handleNextFeature} variant="outline" size="lg">
              Next
            </Button>
          </div>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="bg-primary py-20 text-primary-foreground text-center">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="container mx-auto px-4"
        >
          <h3 className="text-4xl font-bold mb-4">Ready to Transform Your Farm?</h3>
          <p className="text-lg mb-8">Join BioSecure Farm today and take the first step towards a smarter, more secure, and sustainable agricultural future.</p>
          <Button asChild size="lg" variant="secondary" className="shadow-lg hover:shadow-xl transition-all duration-300">
            <Link to="/register">Sign Up Now</Link>
          </Button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-secondary py-10">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p className="mb-4">&copy; 2025 BioSecure Farm. All rights reserved.</p>
          <div className="flex justify-center space-x-6">
            <a href="#" className="hover:text-primary transition-colors duration-300">Privacy Policy</a>
            <a href="#" className="hover:text-primary transition-colors duration-300">Terms of Service</a>
            <a href="#" className="hover:text-primary transition-colors duration-300">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
