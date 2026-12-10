export interface PiperPhonemizeModule {
  callMain: (args: string[]) => number;
}

export interface PiperPhonemizeOptions {
  print?: (text: string) => void;
  printErr?: (text: string) => void;
  locateFile?: (path: string, prefix?: string) => string;
}

export declare function createPiperPhonemize(
  options?: PiperPhonemizeOptions
): Promise<PiperPhonemizeModule>;
