import { refreshAdvertPrices } from "./refresh-advert-prices.js";
import { removeDeletedUsersByDateCronJob } from "./remove-deleted-users-by-date.js";
import { removeOldHashesCronJob } from "./remove-old-hashes.js";
//import { recalculateAdvertPrices } from "./recalculate-advert-prices";

export const cronRunner = () => {
    removeOldHashesCronJob.start();
    refreshAdvertPrices.start();
    removeDeletedUsersByDateCronJob.start();
};
