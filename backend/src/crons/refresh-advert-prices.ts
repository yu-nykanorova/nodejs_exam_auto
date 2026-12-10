import { CronJob } from "cron";

import { advertService } from "../services/advert.service.js";

const handler = async () => {
    try {
        await advertService.refreshAllAdvertsPrices();
        console.log("advert prices refreshed");
    } catch (e) {
        console.error(e);
    }
};

export const refreshAdvertPrices = new CronJob("0 0 * * *", handler);
