console.log("Hello via Bun!");

import { Noir } from '@noir-lang/noir_js';
import circuitJson from './hello_circuit/target/hello_circuit.json' with { type: "json" }
import { Barretenberg, deflattenFields, RawBuffer, UltraHonkBackend, type ProofData } from '@aztec/bb.js';
import { main } from 'bun';
import fs from 'fs'



const witnessBuffer = fs.readFileSync('./hello_circuit/target/hello_circuit.gz')
// const parsedCircuit = JSON.parse(circuitJson)
const helloWorld = new Noir(circuitJson)


const { witness: mainWitness } = await helloWorld.execute({ x: 1, y: 2 })
console.log(mainWitness)

const mainBackend = new UltraHonkBackend(circuitJson.bytecode, { threads: 8 })

const mainProofData: ProofData = await mainBackend.generateProof(mainWitness)

const mainVerificationKey = await mainBackend.getVerificationKey()

console.log("verifying proof")
const isValid = await mainBackend.verifyProof(mainProofData)
console.log(`Proof verification: ${isValid ? 'SUCCESS' : 'FAILED'}`)

const proofAsFields = deflattenFields(new RawBuffer(mainProofData.proof))
const barretenbergAPI = await Barretenberg.new({ threads: 1 });
const vkAsFields = (await barretenbergAPI.acirVkAsFieldsUltraHonk(new RawBuffer(mainVerificationKey)))
  .map(field => field.toString());

fs.writeFileSync('data.json', JSON.stringify({ proofAsFields, vkAsFields, publicInputs: mainProofData.publicInputs }, null, 2))

await barretenbergAPI.destroy()

console.log("DOne")
