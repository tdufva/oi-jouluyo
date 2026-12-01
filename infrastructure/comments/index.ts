import {createHandler} from './handler.mjs';

// Publishable keys are checked in the handler; privileged keys stay in the edge environment.
Deno.serve(createHandler({env: name => Deno.env.get(name)}));
