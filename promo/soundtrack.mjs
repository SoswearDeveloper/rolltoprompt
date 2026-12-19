const beat = "mod(t,0.5)";
const bar = "mod(floor(t/2),4)";
const root = `(-4*eq(${bar},1)+3*eq(${bar},2)-2*eq(${bar},3))`;
const step = "mod(floor(t*8),4)";
const arpNote = `(4*eq(${step},1)+7*eq(${step},2)+12*eq(${step},3))`;
const lag = "gte(t,11)*lt(t,11.5)";

const kick = `0.9*sin(2*PI*(45+140*exp(-${beat}*30))*${beat})*exp(-${beat}*7)`;
const hat = "0.1*(2*random(0)-1)*exp(-mod(t+0.25,0.5)*45)";
const arp = `0.07*sgn(sin(2*PI*220*pow(2,(${root}+${arpNote})/12)*t))*exp(-mod(t,0.125)*12)`;
const bass = `0.22*sin(2*PI*55*pow(2,${root}/12)*t)*(1-exp(-${beat}*10))`;
const boom = "0.9*gte(t,17.5)*sin(2*PI*(40+70*exp(-(t-17.5)*5))*(t-17.5))*exp(-(t-17.5)*2.2)";
const explosion = "0.5*gte(t,5)*(2*random(1)-1)*exp(-(t-5)*4)";
const glitch = `0.15*${lag}*sgn(sin(2*PI*1000*t))`;
const saw = (f) => `(2*mod(${f}*t,1)-1)`;
const hornWindow = "(gte(t,19.2)*lt(t,19.38)+gte(t,19.45)*lt(t,19.63)+gte(t,19.7)*lt(t,20.2))";
const horn = `0.09*${hornWindow}*(${saw(440)}+${saw(554)}+${saw(659)})`;

export function soundtrack(duration) {
  const music = `(1-${lag})*(${kick}+${hat}+${arp}+${bass})`;
  return `aevalsrc='0.75*(${music}+${boom}+${explosion}+${glitch}+${horn})':s=44100:d=${duration}`;
}
