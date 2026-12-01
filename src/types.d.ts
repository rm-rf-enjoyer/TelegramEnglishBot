declare module "piper-phonemize" {
  const piperPhonemize: {
    phonemizeToString(text: string, voice?: string): string[] | null;
  };
  export default piperPhonemize;
}
