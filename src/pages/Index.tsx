import React, { useState, useEffect } from 'react';
import LiteBriteBoard from '@/components/LiteBriteBoard';
import { PEG_COLORS } from '@/lib/constants';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import Footer from '@/components/Footer';
import FullscreenButton from '@/components/FullscreenButton';
import FitToScreen from '@/components/FitToScreen';

const Index: React.FC = () => {
  const title = "Brite-Lite!";
  const nonBlackColors = PEG_COLORS;

  const [letterColors, setLetterColors] = useState<string[]>(() => 
    // Use nonBlackColors for initial state as well
    title.split('').map(() => nonBlackColors[Math.floor(Math.random() * nonBlackColors.length)].value)
  );

  useEffect(() => {
    const intervalId = setInterval(() => {
      setLetterColors(
        // Use nonBlackColors for random selection in interval
        title.split('').map(() => nonBlackColors[Math.floor(Math.random() * nonBlackColors.length)].value)
      );
    }, 500); 

    return () => clearInterval(intervalId);
  }, [title]); 

  return (
    <div className="min-h-screen bg-gray-900 px-4 flex flex-col items-center">
      <FullscreenButton />
      {/* Title + board scale together to fill the window (and fullscreen) */}
      <FitToScreen>
      <div className="flex flex-col items-center mb-0">
        <h1 className="text-4xl font-bold mb-2 text-white font-ribeye"> 
          {title.split('').map((letter, index) => (
            <span key={index} style={{ color: letterColors[index], transition: 'color 0.3s ease' }}>
              {letter}
            </span>
          ))}
        </h1>
        <div className="text-center text-gray-400 text-sm mb-0 max-w-2xl mx-auto">
          <p className="text-white font-sans font-light">
            Click or tap a peg to light it up, and click a lit peg again to turn it off. Hold and drag to paint lots of pegs at once! Use the text tool to easily generate glowing text!{' '}
            <Dialog>
              <DialogTrigger asChild>
                <span className="text-blue-400 underline cursor-pointer hover:text-blue-300 transition-colors">Click here to learn more about this famous toy.</span>
              </DialogTrigger>
              <DialogContent className="sm:max-w-3xl bg-gray-800 border-gray-700 text-gray-200">
                <DialogHeader>
                  <DialogTitle className="text-xl text-white">What is Brite-Lite?</DialogTitle>
                </DialogHeader>
                <DialogDescription asChild>
                  <div className="mt-2 space-y-4 text-sm font-sans font-light">
                  <img
                    src={`${import.meta.env.BASE_URL}lovable-uploads/315b283c-8c23-45f9-afd8-94fefca84bae.png`}
                    alt="The original 1960s LITE-BRITE box"
                    className="mx-auto mb-2 w-40 rounded-lg sm:float-left sm:mr-5 sm:mb-1 sm:mt-1"
                  />
                  <p className="text-white">
                    Brite-Lite is a digital version of the classic light-up peg toy. On the real one, you push colored plastic pegs into a black screen, switch on the light behind it, and your picture glows like a little neon sign. You can draw your own designs or follow a template that shows where each color goes. Here you click instead of push, and no pegs end up under the couch.
                  </p>
                  <p className="text-white">
                    The original Lite-Brite came out in 1967 from Hasbro, and you can still buy one today. It has shown up in cartoons, in movies and on the popular television show <em>Stranger Things</em>. In February 2013, a Lite-Brite mural in St. Paul, Minnesota, made with 596,897 pegs, set the Guinness World Record for the largest Lite-Brite picture.
                  </p>
                  <p className="text-white">
                    Want a blast from the past? <a href="https://youtu.be/fzGzu93yFKI?si=u4vn7oPyq3JeFv0U" target="_blank" rel="noopener noreferrer" className="text-blue-400 underline hover:text-blue-300 transition-colors">Watch a vintage Lite-Brite commercial from the 70s.</a> For me, at least, it's a real trip down memory lane.
                  </p>
                  <p className="text-gray-400 text-xs clear-both">
                    Brite-Lite is an independent fan project by Quadratic Games. It is not affiliated with or endorsed by Hasbro, which owns the Lite-Brite trademark.
                  </p>
                  </div>
                </DialogDescription>
                <DialogFooter className="mt-6">
                  <DialogClose asChild>
                    <Button type="button" variant="secondary" className="bg-gray-600 hover:bg-gray-500 text-white">Close</Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </p>
        </div>
      </div>
      <LiteBriteBoard />
      </FitToScreen>
      <Footer />
    </div>
  );
};

export default Index;
