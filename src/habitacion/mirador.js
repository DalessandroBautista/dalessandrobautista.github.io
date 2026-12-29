// Desde dónde se mira la ciudad: posición del ojo en metros y rumbo de la ventana.
export const OJO = [165, 34, 74];
const CATEDRAL = [-141, 155];
export const RUMBO =
  Math.atan2(CATEDRAL[0] - OJO[0], CATEDRAL[1] - OJO[2]) + 0.37;
