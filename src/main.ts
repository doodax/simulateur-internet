import { createGlobe } from './globe/globe';
import { showErrors, startEngine } from './story/engine';
import { errors, steps } from './story/steps';

if (errors.length) showErrors(errors);
else startEngine(createGlobe(document.getElementById('globe')!), steps);
