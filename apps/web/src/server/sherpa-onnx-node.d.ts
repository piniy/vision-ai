// The package ships no types. Only what speech.ts uses is declared.
declare module 'sherpa-onnx-node' {
  export class GenerationConfig {
    constructor(options: { sid: number; numSteps: number; extra: { lang: string } })
  }
  export class OfflineTts {
    static createAsync(config: object): Promise<OfflineTts>
    generateAsync(request: {
      text: string
      enableExternalBuffer: boolean
      generationConfig: GenerationConfig
    }): Promise<{ samples: Float32Array; sampleRate: number }>
  }
}
