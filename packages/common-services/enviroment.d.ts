declare global {
	namespace NodeJS {
		interface ProcessEnv {
			DB_HOST: string;
			DB_PORT: string;
			NODE_ENV: "development" | "production";
			JWT_ACCESS_SECRET: string;
			JWT_REFRESH_SECRET: string;
		}
	}
}

// If this file has no imports/exports, we add this to make it a module
export {};
