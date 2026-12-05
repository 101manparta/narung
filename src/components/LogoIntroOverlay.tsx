import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

interface LogoIntroOverlayProps {
  visible: boolean;
  onComplete: () => void;
}

const NARUNG_LOGO_PATH =
  'M266.0 396.5 L261.0 395.5 L257.5 391.0 L259.5 371.0 L273.5 334.0 L290.5 298.0 L303.5 257.0 L313.5 234.0 L338.5 201.0 L349.0 190.5 L363.0 180.5 L378.0 173.5 L428.0 159.5 L466.0 140.5 L480.0 135.5 L506.0 131.5 L530.0 123.5 L586.0 126.5 L607.0 131.5 L624.0 139.5 L678.0 174.5 L695.0 182.5 L718.0 199.5 L727.5 209.0 L734.5 220.0 L734.5 228.0 L731.0 231.5 L727.0 231.5 L707.0 211.5 L686.0 198.5 L670.0 184.5 L654.0 175.5 L642.0 171.5 L591.0 164.5 L579.0 160.5 L565.0 152.5 L556.0 157.5 L528.0 162.5 L510.0 175.5 L500.0 179.5 L456.0 184.5 L442.0 192.5 L415.0 216.5 L379.0 236.5 L364.5 250.0 L339.5 288.0 L315.5 313.0 L289.5 349.0 L282.5 362.0 L275.5 384.0 L271.5 392.0 L266.0 396.5 Z M582.0 928.5 L560.0 928.5 L549.0 926.5 L520.0 917.5 L495.0 905.5 L475.5 890.0 L450.5 854.0 L443.0 846.5 L427.0 836.5 L407.5 814.0 L391.5 786.0 L371.5 741.0 L363.5 728.0 L350.5 714.0 L346.5 699.0 L344.5 676.0 L339.5 662.0 L329.0 649.5 L311.5 635.0 L308.5 629.0 L308.5 572.0 L303.5 544.0 L303.5 518.0 L307.5 487.0 L306.5 424.0 L309.5 395.0 L321.5 356.0 L333.5 331.0 L344.5 313.0 L354.5 300.0 L375.0 280.5 L473.0 216.5 L497.0 205.5 L516.0 199.5 L556.0 192.5 L588.0 192.5 L602.0 194.5 L628.0 200.5 L655.0 211.5 L686.0 232.5 L719.0 258.5 L741.5 281.0 L751.5 297.0 L762.5 332.0 L775.5 403.0 L791.5 473.0 L790.5 501.0 L778.5 556.0 L777.5 619.0 L770.5 652.0 L765.5 667.0 L759.0 673.5 L754.0 671.5 L748.5 666.0 L742.5 655.0 L738.5 640.0 L732.5 587.0 L732.5 566.0 L741.5 527.0 L742.5 500.0 L714.5 374.0 L702.5 333.0 L695.5 317.0 L688.0 308.5 L656.0 287.5 L626.0 258.5 L605.0 248.5 L588.0 246.5 L554.0 246.5 L530.0 250.5 L514.0 259.5 L466.0 296.5 L413.0 327.5 L393.5 344.0 L381.5 361.0 L369.5 390.0 L365.5 406.0 L360.5 442.0 L348.5 483.0 L335.5 515.0 L331.5 546.0 L333.5 564.0 L341.5 597.0 L361.5 666.0 L372.5 697.0 L396.5 747.0 L424.5 789.0 L435.5 811.0 L445.0 823.5 L478.0 847.5 L513.0 880.5 L539.0 895.5 L552.0 899.5 L586.0 901.5 L620.0 898.5 L641.0 894.5 L667.0 885.5 L691.0 880.5 L704.0 880.5 L710.5 885.0 L710.5 891.0 L706.0 895.5 L694.0 901.5 L631.0 919.5 L582.0 928.5 Z M840.0 437.5 L832.0 436.5 L820.0 429.5 L804.5 415.0 L799.5 407.0 L796.5 396.0 L794.5 369.0 L791.5 357.0 L779.5 321.0 L762.5 279.0 L762.0 263.5 L766.0 263.5 L771.5 269.0 L781.5 285.0 L795.5 317.0 L807.5 354.0 L839.5 408.0 L844.5 424.0 L844.5 431.0 L840.0 437.5 Z M602.0 866.5 L578.0 866.5 L570.0 864.5 L542.0 851.5 L513.0 843.5 L489.0 827.5 L470.5 807.0 L455.5 773.0 L428.5 734.0 L417.5 706.0 L393.5 564.0 L387.5 511.0 L388.5 472.0 L395.5 443.0 L408.5 415.0 L424.5 387.0 L449.5 350.0 L465.0 335.5 L479.0 329.5 L494.0 326.5 L517.0 309.5 L557.0 291.5 L570.0 287.5 L577.0 287.5 L583.0 290.5 L635.0 342.5 L663.0 359.5 L670.5 368.0 L674.5 383.0 L691.5 422.0 L695.5 436.0 L694.5 455.0 L690.5 474.0 L690.5 500.0 L693.5 512.0 L694.5 540.0 L692.5 564.0 L686.5 592.0 L686.5 607.0 L689.5 618.0 L704.5 653.0 L708.5 689.0 L717.5 723.0 L719.5 728.0 L743.0 748.5 L766.0 761.5 L784.0 768.5 L787.5 772.0 L784.0 774.5 L762.0 772.5 L740.0 764.5 L718.0 751.5 L705.5 739.0 L696.5 724.0 L681.5 676.0 L676.0 669.5 L656.0 655.5 L646.5 643.0 L642.5 631.0 L642.5 593.0 L647.5 539.0 L646.5 512.0 L638.5 491.0 L622.5 466.0 L614.5 426.0 L605.5 408.0 L589.0 388.5 L583.0 384.5 L575.0 382.5 L559.0 384.5 L524.0 382.5 L505.0 388.5 L497.0 394.5 L482.5 411.0 L466.5 438.0 L444.5 468.0 L435.5 488.0 L431.5 508.0 L431.5 527.0 L436.5 586.0 L436.5 615.0 L429.5 662.0 L433.5 673.0 L446.5 688.0 L455.5 704.0 L475.5 755.0 L479.5 761.0 L493.0 773.5 L523.0 789.5 L541.0 801.5 L558.0 808.5 L568.0 810.5 L609.0 808.5 L617.0 810.5 L634.0 818.5 L656.0 834.5 L676.0 840.5 L700.0 840.5 L732.0 831.5 L738.5 833.0 L737.5 838.0 L724.0 849.5 L697.0 860.5 L637.0 861.5 L602.0 866.5 Z M344.0 843.5 L333.0 837.5 L323.5 828.0 L313.5 815.0 L299.5 791.0 L277.5 743.0 L261.5 702.0 L249.5 655.0 L248.5 624.0 L254.5 575.0 L251.5 560.0 L244.5 547.0 L245.5 505.0 L240.5 466.0 L241.5 452.0 L245.5 442.0 L250.0 437.5 L263.0 432.5 L274.5 424.0 L280.5 411.0 L287.0 402.5 L289.5 405.0 L289.5 413.0 L273.5 474.0 L268.5 508.0 L268.5 536.0 L271.5 553.0 L277.5 572.0 L279.5 593.0 L276.5 639.0 L281.5 660.0 L289.5 675.0 L303.5 692.0 L308.5 705.0 L322.5 788.0 L328.5 805.0 L343.5 835.0 L344.0 843.5 Z M587.0 591.5 L585.5 591.0 L578.5 566.0 L570.5 550.0 L559.5 535.0 L534.5 513.0 L522.5 493.0 L516.5 473.0 L515.5 457.0 L518.5 442.0 L523.0 437.5 L535.0 434.5 L553.0 434.5 L564.0 437.5 L575.0 443.5 L584.5 452.0 L598.5 474.0 L607.5 504.0 L608.5 535.0 L602.5 563.0 L597.5 575.0 L587.0 591.5 Z M541.0 618.5 L522.0 617.5 L511.0 613.5 L502.0 607.5 L487.5 591.0 L475.5 564.0 L470.5 533.0 L472.5 508.0 L479.5 485.0 L488.5 468.0 L498.0 455.5 L499.5 482.0 L508.5 510.0 L514.5 519.0 L550.5 554.0 L559.5 567.0 L568.5 587.0 L571.5 607.0 L557.0 614.5 L541.0 618.5 Z M774.0 740.5 L760.0 739.5 L752.0 735.5 L728.5 713.0 L727.5 710.0 L729.0 708.5 L735.0 709.5 L751.0 719.5 L768.0 720.5 L776.0 718.5 L789.5 705.0 L803.5 677.0 L810.5 645.0 L811.5 595.0 L822.5 530.0 L820.5 479.0 L823.5 467.0 L826.0 464.5 L829.0 464.5 L839.5 474.0 L844.5 486.0 L839.5 550.0 L839.5 589.0 L841.5 614.0 L840.5 635.0 L829.5 679.0 L813.5 722.0 L804.0 733.5 L798.0 736.5 L774.0 740.5 Z M689.0 793.5 L677.0 793.5 L649.0 786.5 L643.0 786.5 L636.0 791.5 L604.0 791.5 L594.0 789.5 L574.0 779.5 L553.0 760.5 L527.0 750.5 L508.0 738.5 L493.5 720.0 L475.5 682.0 L466.5 670.0 L461.5 657.0 L457.5 631.0 L456.5 581.0 L459.0 578.5 L462.5 581.0 L474.5 608.0 L491.5 634.0 L498.0 639.5 L512.0 643.5 L521.5 650.0 L520.5 656.0 L512.5 666.0 L512.5 673.0 L518.5 685.0 L556.5 720.0 L577.0 744.5 L591.0 750.5 L620.0 757.5 L646.0 773.5 L675.0 775.5 L682.0 777.5 L693.5 788.0 L693.5 790.0 L689.0 793.5 Z M688.0 751.5 L674.0 750.5 L653.0 742.5 L613.0 736.5 L602.0 732.5 L581.5 711.0 L577.5 702.0 L575.5 684.0 L573.5 680.0 L564.0 673.5 L551.0 670.5 L543.5 663.0 L545.5 656.0 L554.0 647.5 L589.0 626.5 L598.5 617.0 L605.5 607.0 L617.0 580.5 L622.5 585.0 L623.5 588.0 L623.5 606.0 L618.5 622.0 L603.5 648.0 L601.5 654.0 L602.5 666.0 L608.0 672.5 L622.0 678.5 L625.5 682.0 L632.5 698.0 L642.0 708.5 L652.0 715.5 L671.0 724.5 L684.5 734.0 L693.5 746.0 L692.5 749.0 L688.0 751.5 Z M558.0 955.5 L518.0 954.5 L476.0 945.5 L429.0 928.5 L399.0 910.5 L383.5 895.0 L374.5 877.0 L371.5 847.0 L373.5 823.0 L376.0 821.5 L386.5 828.0 L404.0 858.5 L413.0 863.5 L431.0 869.5 L437.5 876.0 L459.5 920.0 L469.0 930.5 L481.0 938.5 L508.0 945.5 L593.0 944.5 L600.5 948.0 L600.0 950.5 L595.0 952.5 L558.0 955.5 Z';

export const LogoIntroOverlay: React.FC<LogoIntroOverlayProps> = ({
  visible,
  onComplete,
}) => {
  const holeRef = useRef<SVGCircleElement | null>(null);
  const shapeRef = useRef<SVGPathElement | null>(null);
  const [showBrand, setShowBrand] = useState(false);
  const [showDivider, setShowDivider] = useState(false);

  useEffect(() => {
    if (!visible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const startR = 640;
    const endR = 0;
    const duration = reduce ? 1 : 2600;
    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    let rafId = 0;
    let dividerTimer = 0;
    let exitTimer = 0;

    const startTimer = window.setTimeout(() => {
      const t0 = performance.now();
      const step = (now: number) => {
        const t = Math.min((now - t0) / duration, 1);
        const e = easeOutCubic(t);
        if (holeRef.current) {
          holeRef.current.setAttribute(
            'r',
            (startR + (endR - startR) * e).toFixed(1)
          );
        }
        if (shapeRef.current) {
          const scale = 1.12 - 0.12 * e;
          shapeRef.current.style.transform = `scale(${scale})`;
        }

        if (t < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          setShowBrand(true);
          dividerTimer = window.setTimeout(() => {
            setShowDivider(true);
          }, reduce ? 10 : 500);
          exitTimer = window.setTimeout(() => {
            onComplete();
          }, reduce ? 600 : 2100);
        }
      };

      rafId = window.requestAnimationFrame(step);
    }, reduce ? 0 : 250);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(startTimer);
      window.clearTimeout(dividerTimer);
      window.clearTimeout(exitTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [visible, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="narung-logo-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,#003b95_0%,#002a6b_100%)] px-6 select-none overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Narung Coffee & Eatery Intro"
        >
          <main className="flex flex-col items-center justify-center gap-8">
            <svg
              className="w-[min(48vmin,380px)] h-auto overflow-visible"
              viewBox="0 0 1080 1080"
              aria-label="Logo Narung"
            >
              <defs>
                <mask
                  id="narung-intro-reveal"
                  maskUnits="userSpaceOnUse"
                  x="0"
                  y="0"
                  width="1080"
                  height="1080"
                >
                  <rect x="0" y="0" width="1080" height="1080" fill="#fff" />
                  <circle
                    ref={holeRef}
                    cx="540"
                    cy="540"
                    r="640"
                    fill="#000"
                  />
                </mask>
              </defs>
              <path
                ref={shapeRef}
                mask="url(#narung-intro-reveal)"
                fill="#ffffff"
                fillRule="evenodd"
                className="origin-[540px_540px]"
                d={NARUNG_LOGO_PATH}
              />
            </svg>

            <div
              className={`text-center transition-all duration-[1200ms] ease-out ${
                showBrand
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-3.5'
              }`}
            >
              <h1 className="font-[family-name:var(--font-intro-serif)] font-semibold text-white uppercase text-[clamp(2.2rem,7vw,4.4rem)] tracking-[0.32em] pl-[0.32em] leading-none">
                Narung
              </h1>
              <div className="flex items-center justify-center gap-4 my-3.5 mx-auto">
                <span
                  className={`block h-px bg-[#c9a85c] transition-all duration-1000 ease-out ${
                    showDivider ? 'w-14' : 'w-0'
                  }`}
                />
                <span
                  className={`block h-px bg-[#c9a85c] transition-all duration-1000 ease-out ${
                    showDivider ? 'w-14' : 'w-0'
                  }`}
                />
              </div>
              <p className="font-[family-name:var(--font-intro-sans)] font-light text-[#c9a85c] uppercase text-[clamp(0.7rem,2vw,0.95rem)] tracking-[0.55em] pl-[0.55em]">
                Coffee &amp; Eatery
              </p>
            </div>
          </main>

          <button
            type="button"
            onClick={onComplete}
            className="absolute bottom-7 right-7 inline-flex items-center gap-2 border border-[#c9a85c]/45 bg-[#002a6b]/70 hover:bg-[#c9a85c] hover:text-[#002a6b] text-[#c9a85c] px-4 py-2 text-xs font-medium tracking-widest uppercase transition-colors cursor-pointer"
          >
            <span>Masuk Website</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
