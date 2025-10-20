import getConfig from "next/config";
import apiHelper from "@@helper/server/apiHelper";
import {genConnection} from "@/lib/prisma";
import {DB, DB_TABLE} from "@@enum/DBEnum";
import {PROJECT_SETTING} from "@@enum/ProjectEnum";
import {overAllCheckResponseProp} from "@@types/BaseCMSTypes";
import _ from "lodash";
import fileManagerConnector from "@@helper/server/fileManagerConnector";

const { publicRuntimeConfig } = getConfig();

async function checkOverAll() {
	let apiResponse: overAllCheckResponseProp = {
		checking: {
			nodeVersion: parseInt(process.versions.node) >= 16,
			apiConnection: true,
			dbStaging: true,
		},
		mailSupport: false,
		socialLogin: {},
	};

	if (publicRuntimeConfig.HAS_PUBLISH) {
		apiResponse = {
			...apiResponse,
			checking: { ...apiResponse.checking, dbLive: true },
		};
	}

	try {
		if (publicRuntimeConfig.RESOURCE_PROVIDER !== "none") {
			apiResponse = {
				...apiResponse,
				checking: {
					...apiResponse.checking,
					...(await fileManagerConnector.checkStatus()),
				},
			};
		}

		const repo = genConnection(DB.STAGING)[DB_TABLE.SETTING];
		const setting = await repo.findMany({
			select: { id: true, value: true },
			where: {
				id: {
					in: [
						PROJECT_SETTING.FACEBOOK_APP_ID,
						PROJECT_SETTING.GOOGLE_CLIENT_ID,
						PROJECT_SETTING.MAIL_HOST,
					],
				},
			},
		});

		setting
			.filter((v) => !_.isEmpty(v.value))
			.map((v) => {
				switch (v.id) {
					case PROJECT_SETTING.MAIL_HOST:
						apiResponse.mailSupport = true;
						break;
					case PROJECT_SETTING.FACEBOOK_APP_ID:
						apiResponse.socialLogin["facebook"] = v.value;
						break;

					case PROJECT_SETTING.GOOGLE_CLIENT_ID:
						apiResponse.socialLogin["google"] = v.value;
						break;
				}
			});
	} catch (error) {
		if (publicRuntimeConfig.HAS_PUBLISH) {
			apiResponse.checking.dbLive = false;
		}
		apiResponse.checking.dbStaging = false;
	}
	return { result: apiResponse };
}

const apiFunc = {
	GET: checkOverAll,
};
export default apiHelper.withSource(
	async (req, res) => await apiFunc[req.method](req, res),
	Object.keys(apiFunc)
);
