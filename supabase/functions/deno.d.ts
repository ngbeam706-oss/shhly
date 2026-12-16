declare const Deno: {
  env: {
    get(key: string): string | undefined;
  };
  serve(handler: (req: Request) => Response | Promise<Response>): void;
};

declare module 'https://esm.sh/*' {
  const content: any;
  export default content;
  export function createClient(...args: any[]): any;
}
