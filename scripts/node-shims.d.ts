declare module 'node:*' {
  const anyMod: any;
  export default anyMod;
  export const strict: any;
  export const readFileSync: any;
  export const writeFileSync: any;
  export const existsSync: any;
  export const statSync: any;
  export const resolve: any;
  export const join: any;
  export const Script: any;
}

declare const process: {
  argv: string[];
  exit: (code?: number) => never;
};
