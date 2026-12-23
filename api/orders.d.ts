type ApiRequest = AsyncIterable<Uint8Array> & {
    method?: string;
    body?: unknown;
    headers?: Record<string, string | string[] | undefined>;
};
type ApiResponse = {
    statusCode: number;
    setHeader: (name: string, value: string) => void;
    end: (body?: string) => void;
};
export default function handler(req: ApiRequest, res: ApiResponse): Promise<void>;
export {};
//# sourceMappingURL=orders.d.ts.map