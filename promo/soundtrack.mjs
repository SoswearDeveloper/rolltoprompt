const beat = "mod(t,0.5)";
const bar = "mod(floor(t/2),4)";
const root = `(-4*eq(${bar},1)+3*eq(${bar},2)-2*eq(${bar},3))`;
const step = "mod(floor(t*8),4)";
const arpNote = `(4*eq(${step},1)+7*eq(${step},2)+12*eq(${step},3))`;

const kick = `0.9*sin(2*PI*(45+140*exp(-${beat}*30))*${beat})*exp(-${beat}*7)`;
const hat = "0.1*(2*random(0)-1)*exp(-mod(t+0.25,0.5)*45)";
const arp = `0.07*sgn(sin(2*PI*220*pow(2,(${root}+${arpNote})/12)*t))*exp(-mod(t,0.125)*12)`;
const bass = `0.22*sin(2*PI*55*pow(2,${root}/12)*t)*(1-exp(-${beat}*10))`;
const party = `(${kick}+${hat}+${arp}+${bass})`;

const keyStep = "mod(floor(t*2.5),8)";
const keyNote = `(4*eq(${keyStep},1)+7*eq(${keyStep},2)+11*eq(${keyStep},3)+12*eq(${keyStep},4)+11*eq(${keyStep},5)+7*eq(${keyStep},6)+4*eq(${keyStep},7))`;
const piano = `0.16*sin(2*PI*261.63*pow(2,${keyNote}/12)*t)*exp(-mod(t,0.4)*4)`;
const pad = "0.04*(sin(2*PI*130.81*t)+sin(2*PI*196*t)+sin(2*PI*329.63*t))";

const between = (a, b) => `gte(t,${a})*lt(t,${b})`;
const boom = (t0) => `0.9*gte(t,${t0})*sin(2*PI*(40+70*exp(-(t-${t0})*5))*(t-${t0}))*exp(-(t-${t0})*2.2)`;
const saw = (f) => `(2*mod(${f}*t,1)-1)`;
const horn = (t0) => `0.09*(${between(t0, t0 + 0.18)}+${between(t0 + 0.25, t0 + 0.43)}+${between(t0 + 0.5, t0 + 1)})*(${saw(440)}+${saw(554)}+${saw(659)})`;
const wail = (t0, len) => `0.07*${between(t0, t0 + len)}*(${saw(`(620-140*(t-${t0})+25*sin(2*PI*6*t))`)}+${saw(`(930-210*(t-${t0}))`)})`;
const meltSlide = (t0, len) => `0.25*${between(t0, t0 + len)}*sin(2*PI*(500*exp(-(t-${t0})*1.2))*(t-${t0}))*exp(-(t-${t0})*0.8)`;
const ding = (t0) => `0.3*gte(t,${t0})*sin(2*PI*1568*(t-${t0}))*exp(-(t-${t0})*7)`;
const noiseHit = (t0) => `0.5*gte(t,${t0})*(2*random(1)-1)*exp(-(t-${t0})*4)`;

const TRACKS = {
  promo: () => {
    const lag = between(11, 11.5);
    return `(1-${lag})*${party}+${boom(17.5)}+${noiseHit(5)}+0.15*${lag}*sgn(sin(2*PI*1000*t))+${horn(19.2)}`;
  },
  "pro-rollers": () => {
    const stoner = 21.6, finale = stoner + 6, turn = finale + 6.8, melt = finale + 7.6, sink = finale + 9.4, reveal = sink + 1.4, outro = finale + 13.4;
    const soft = between(finale, outro);
    return `(1-${soft})*${party}+${soft}*(${piano}+${pad})+${boom(2.6)}+${boom(finale)}+${wail(turn + 0.3, 1.6)}+${meltSlide(melt, 2.2)}+${boom(sink)}+${boom(reveal)}+${boom(outro + 0.1)}+${horn(15.6)}+${ding(stoner + 0.5)}+${ding(stoner + 1.0)}+${ding(stoner + 1.5)}+${boom(stoner + 4.6)}`;
  },
};

export function soundtrack(name, duration) {
  if (!TRACKS[name]) throw new Error(`no soundtrack for ${name}`);
  return `aevalsrc='0.75*(${TRACKS[name]()})':s=44100:d=${duration}`;
}
