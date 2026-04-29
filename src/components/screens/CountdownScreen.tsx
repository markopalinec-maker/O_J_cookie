import { useState, useEffect } from 'react';

interface Props {
  onGo: () => void;
}

export default function CountdownScreen({ onGo }: Props) {
  const [step, setStep] = useState<number | 'Kreni!'>(3);

  useEffect(() => {
    const steps: (number | 'Kreni!')[] = [3, 2, 1, 'Kreni!'];
    let i = 0;

    const advance = () => {
      i++;
      if (i < steps.length) {
        setStep(steps[i]);
        setTimeout(advance, i === steps.length - 1 ? 700 : 900);
      } else {
        onGo();
      }
    };

    const t = setTimeout(advance, 900);
    return () => clearTimeout(t);
  }, [onGo]);

  const isGo = step === 'Kreni!';

  return (
    <div className="screen">
      <div className="screen-overlay" />
      <div className="screen-content">
        <div key={String(step)} className={isGo ? 'countdown-go' : 'countdown-number'}>
          {step}
        </div>
      </div>
    </div>
  );
}
