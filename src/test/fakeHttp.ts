import {
  AxiosError,
  type AxiosAdapter,
  type InternalAxiosRequestConfig,
} from "axios";
import api from "../services/api";

export interface RecordedRequest {
  method: string;
  url: string;
  authorization: string | undefined;
}

type Reply = { status: number; data?: unknown };
type Handler = (req: RecordedRequest) => Reply | Promise<Reply>;

/**
 * Replaces the HTTP transport of the real axios instance (the network
 * boundary). Interceptors, retries and services under test stay real.
 * Returns the recorded outgoing requests and a restore function.
 */
export function installFakeHttp(handler: Handler) {
  const requests: RecordedRequest[] = [];
  const original = api.defaults.adapter;

  const adapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
    const req: RecordedRequest = {
      method: (config.method ?? "get").toLowerCase(),
      url: config.url ?? "",
      authorization: config.headers?.Authorization as string | undefined,
    };
    requests.push(req);
    const reply = await handler(req);
    const response = {
      status: reply.status,
      statusText: String(reply.status),
      data: reply.data,
      headers: {},
      config,
      request: {},
    };
    if (reply.status >= 200 && reply.status < 300) return response;
    throw new AxiosError(
      `Request failed with status code ${reply.status}`,
      reply.status >= 500
        ? AxiosError.ERR_BAD_RESPONSE
        : AxiosError.ERR_BAD_REQUEST,
      config,
      response.request,
      response,
    );
  };

  api.defaults.adapter = adapter;
  return {
    requests,
    restore: () => {
      api.defaults.adapter = original;
    },
  };
}
