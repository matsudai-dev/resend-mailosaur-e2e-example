declare module "process" {
	global {
		namespace NodeJS {
			interface ProcessEnv {
				NODE_ENV?: string;
				MAILOSAUR_SERVER_ID?: string;
				MAILOSAUR_API_KEY?: string;
			}
		}
	}
}
