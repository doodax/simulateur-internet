import { createGlobe } from './globe/globe';
import { startStory } from './story/story';

startStory(createGlobe(document.getElementById('globe')!));
