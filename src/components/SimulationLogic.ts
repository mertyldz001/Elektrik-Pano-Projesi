import { Wire, MountedComponent, ComponentDef } from '../types';

export interface SimulationState {
  isPowerOn: boolean; // Main control circuit breaker active
  isStopPressed: boolean; // Virtual Stop button SB1 state
  isStartPressed: boolean; // Virtual Start button SB2 state
  isContactor1Active: boolean; // KM1 coil energized
  isContactor2Active: boolean; // KM2 coil energized
  isRelay1Active: boolean; // KA1 coil energized
  activeNodes: string[]; // Set of component_pin keys current is reaching (e.g., "KM1_A1")
}

/**
 * Evaluating terminal voltage and current flow through wires.
 * This function calculates live current connectivity on the defined wire list.
 */
export function resolveCircuit(
  mountedComponents: MountedComponent[],
  componentDefs: ComponentDef[],
  wires: Wire[],
  breakerOn: boolean,
  stopBtnPressed: boolean,
  startBtnPressed: boolean
): SimulationState {
  // Map component instances to their definitions for fast lookup
  const compMap = new Map<string, { mounted: MountedComponent; def: ComponentDef }>();
  mountedComponents.forEach((mc) => {
    const def = componentDefs.find((d) => d.id === mc.componentDefId);
    if (def) {
      compMap.set(mc.id, { mounted: mc, def });
    }
  });

  // State initialization
  const state: SimulationState = {
    isPowerOn: breakerOn,
    isStopPressed: stopBtnPressed,
    isStartPressed: startBtnPressed,
    isContactor1Active: false,
    isContactor2Active: false,
    isRelay1Active: false,
    activeNodes: [],
  };

  if (!breakerOn) {
    return state;
  }

  // Find IDs of components based on their codes (to support multi circuits)
  const getCompIdByCode = (code: string) => {
    for (const [id, value] of compMap.entries()) {
      if (value.def.code === code) return id;
    }
    return null;
  };

  const f2Id = getCompIdByCode('F2'); // Single phase breaker
  const sb1Id = getCompIdByCode('SB1'); // Stop button
  const sb2Id = getCompIdByCode('SB2'); // Start button
  const km1Id = getCompIdByCode('KM1'); // Contactor 1
  const km2Id = getCompIdByCode('KM2'); // Contactor 2
  const ka1Id = getCompIdByCode('KA1'); // Relay
  const x1Id = getCompIdByCode('X1');   // Terminal block X1

  // Trace connectivity. Build a graph of connections from wires.
  const graphModel = new Map<string, string[]>();
  const addConnection = (n1: string, n2: string) => {
    if (!graphModel.has(n1)) graphModel.set(n1, []);
    if (!graphModel.has(n2)) graphModel.set(n2, []);
    graphModel.get(n1)!.push(n2);
    graphModel.get(n2)!.push(n1);
  };

  wires.forEach((w) => {
    const node1 = `${w.fromComponentId}_${w.fromPinId}`;
    const node2 = `${w.toComponentId}_${w.toPinId}`;
    addConnection(node1, node2);
  });

  // Run iterative evaluation of switch states and coil energization.
  // Since coils closing changes contacts, we iterate a few times (fixed point loop) to reach steady state.
  let prevActiveCount = -1;
  let loops = 0;
  const maxIterations = 5;

  let localCoilKM1 = false;
  let localCoilKM2 = false;
  let localCoilKA1 = false;

  while (loops < maxIterations) {
    const energizedSet = new Set<string>();

    // Start with the source of Phase electricity (F2, pin 2 - the breaker output)
    if (f2Id) {
      energizedSet.add(`${f2Id}_2`);
    }

    // Expand energized nodes through wires & component internal closed terminals
    const queue = Array.from(energizedSet);
    const visited = new Set<string>();

    while (queue.length > 0) {
      const node = queue.shift()!;
      if (visited.has(node)) continue;
      visited.add(node);
      energizedSet.add(node);

      const [compId, pinId] = node.split('_');
      const compVal = compMap.get(compId);
      if (!compVal) continue;

      const code = compVal.def.code;

      // 1. Traverse through Wires connected to this terminal
      const neighbors = graphModel.get(node) || [];
      neighbors.forEach((neigh) => {
        if (!visited.has(neigh)) {
          queue.push(neigh);
        }
      });

      // 2. Traverse internally inside the component if the internal switch is closed
      // Sigorta logic: Terminal 1 is internally connected to Terminal 2 if breaker is on
      if (code === 'F2') {
        if (pinId === '1' && !visited.has(`${compId}_2`)) queue.push(`${compId}_2`);
        if (pinId === '2' && !visited.has(`${compId}_1`)) queue.push(`${compId}_1`);
      }

      // Stop Button (SB1 - NC block): Internally connected unless pressed (activated)
      if (code === 'SB1') {
        if (!stopBtnPressed) {
          if (pinId === '1' && !visited.has(`${compId}_2`)) queue.push(`${compId}_2`);
          if (pinId === '2' && !visited.has(`${compId}_1`)) queue.push(`${compId}_1`);
        }
      }

      // Start Button (SB2 - NO block): Internally connected if pressed
      if (code === 'SB2') {
        if (startBtnPressed) {
          if (pinId === '3' && !visited.has(`${compId}_4`)) queue.push(`${compId}_4`);
          if (pinId === '4' && !visited.has(`${compId}_3`)) queue.push(`${compId}_3`);
        }
      }

      // Contactor Auxiliary NO Contacts (KM1: 13-14): Internally connected if coil KM1 active
      if (code === 'KM1') {
        if (localCoilKM1) {
          // Auxiliary NO 13 to 14
          if (pinId === '13' && !visited.has(`${compId}_14`)) queue.push(`${compId}_14`);
          if (pinId === '14' && !visited.has(`${compId}_13`)) queue.push(`${compId}_13`);
          // Power lines pass through
          if (pinId === 'L1' && !visited.has(`${compId}_T1`)) queue.push(`${compId}_T1`);
          if (pinId === 'T1' && !visited.has(`${compId}_L1`)) queue.push(`${compId}_L1`);
          if (pinId === 'L2' && !visited.has(`${compId}_T2`)) queue.push(`${compId}_T2`);
          if (pinId === 'T2' && !visited.has(`${compId}_L2`)) queue.push(`${compId}_L2`);
          if (pinId === 'L3' && !visited.has(`${compId}_T3`)) queue.push(`${compId}_T3`);
          if (pinId === 'T3' && !visited.has(`${compId}_L3`)) queue.push(`${compId}_L3`);
        }
      }

      // Second Contactor (KM2)
      if (code === 'KM2') {
        if (localCoilKM2) {
          if (pinId === '13' && !visited.has(`${compId}_14`)) queue.push(`${compId}_14`);
          if (pinId === '14' && !visited.has(`${compId}_13`)) queue.push(`${compId}_13`);
          if (pinId === 'L1' && !visited.has(`${compId}_T1`)) queue.push(`${compId}_T1`);
          if (pinId === 'L2' && !visited.has(`${compId}_T2`)) queue.push(`${compId}_T2`);
          if (pinId === 'L3' && !visited.has(`${compId}_T3`)) queue.push(`${compId}_T3`);
        }
      }

      // Helper Relay Contacts (KA1COM 9- NO 5): internally connected if Relay active
      if (code === 'KA1') {
        if (localCoilKA1) {
          if (pinId === '9' && !visited.has(`${compId}_5`)) queue.push(`${compId}_5`);
          if (pinId === '5' && !visited.has(`${compId}_9`)) queue.push(`${compId}_9`);
          if (pinId === '12' && !visited.has(`${compId}_1`)) queue.push(`${compId}_1`); // NC open COM
        } else {
          // If deactivated, NC closed (COM 12 and NC 1)
          if (pinId === '12' && !visited.has(`${compId}_1`)) queue.push(`${compId}_1`);
          if (pinId === '1' && !visited.has(`${compId}_12`)) queue.push(`${compId}_12`);
        }
      }
    }

    // Now check if coils are wired to both Phase (energized Set) AND Nötr (grounded reference)!
    // To simplify: we check if bobin coil input A1 is energized, and assume coil output A2 is connected to Nötr X1!
    // Let's check: Did A1 get energized, and is there a wire winding linking A2 back to neutral (X1_N or X1_N_out or similar)?
    // Yes, we will search if A2 is connected in the node graph to X1_N or X1_Notr_Ust or X1_Notr_Alt.
    // If there's an electrical path from KM1_A2 back to X1_N (or anything styled as neutral), the coil activates!
    const isNodeConnectedToNeutral = (startNode: string): boolean => {
      const q = [startNode];
      const vis = new Set<string>();
      while (q.length > 0) {
        const curr = q.shift()!;
        if (vis.has(curr)) continue;
        vis.add(curr);

        const [, pName] = curr.split('_');
        if (curr.includes('X1_N') || pName?.toLowerCase().includes('notr') || pName?.toLowerCase().includes('minus')) {
          return true;
        }

        const neighs = graphModel.get(curr) || [];
        neighs.forEach((n) => {
          if (!vis.has(n)) q.push(n);
        });
      }
      return false;
    };

    let nextCoilKM1 = false;
    let nextCoilKM2 = false;
    let nextCoilKA1 = false;

    if (km1Id) {
      const a1Energized = energizedSet.has(`${km1Id}_A1`);
      const a2Nötr = isNodeConnectedToNeutral(`${km1Id}_A2`);
      nextCoilKM1 = a1Energized && a2Nötr;
    }

    if (km2Id) {
      const a1Energized = energizedSet.has(`${km2Id}_A1`);
      const a2Nötr = isNodeConnectedToNeutral(`${km2Id}_A2`);
      nextCoilKM2 = a1Energized && a2Nötr;
    }

    if (ka1Id) {
      const a1Energized = energizedSet.has(`${ka1Id}_13`); // KA1 coil top terminal 13
      const a2Nötr = isNodeConnectedToNeutral(`${ka1Id}_14`); // KA1 coil top terminal 14
      nextCoilKA1 = a1Energized && a2Nötr;
    }

    // Check if state changed, if so run fixed point again
    if (nextCoilKM1 === localCoilKM1 && nextCoilKM2 === localCoilKM2 && nextCoilKA1 === localCoilKA1) {
      state.activeNodes = Array.from(energizedSet);
      state.isContactor1Active = localCoilKM1;
      state.isContactor2Active = localCoilKM2;
      state.isRelay1Active = localCoilKA1;
      break;
    }

    localCoilKM1 = nextCoilKM1;
    localCoilKM2 = nextCoilKM2;
    localCoilKA1 = nextCoilKA1;

    loops++;
  }

  return state;
}
