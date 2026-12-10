import { config } from "../configs/config.js";
import { CurrencyEnum } from "../enums/currency.enum.js";
import { StatusCodesEnum } from "../enums/status-codes.enum.js";
import { ApiError } from "../errors/api.errors.js";
import { IAdvertCalculatedPrices } from "../interfaces/advert.interface.js";
import {
    ICurrencyApiResponse,
    IExchangeRateData,
} from "../interfaces/currency.interface.js";

class CurrencyService {
    public async getExchangeRates(): Promise<IExchangeRateData> {
        try {
            const response = await fetch(config.PRIVATBANK_API_URL);

            if (!response.ok) {
                throw new Error(`API server error: ${response.status}`);
            }
            const result: ICurrencyApiResponse = await response.json();

            const usd = result.find((item) => item.ccy === CurrencyEnum.USD);
            const eur = result.find((item) => item.ccy === CurrencyEnum.EUR);

            if (!usd || !eur) {
                throw new Error("Failed to receive currencies data from API");
            }

            return {
                EUR: Number(eur.sale),
                USD: Number(usd.sale),
                date: new Date(),
            };
        } catch (e) {
            console.error(e);
            throw e;
        }
    }

    public async calculatePrices(
        initialPrice: number,
        initialCurrency: CurrencyEnum,
        rates: IExchangeRateData,
    ): Promise<IAdvertCalculatedPrices> {
        let baseUAHPrice: number;

        const exchangeRateUSD = rates.USD;
        const exchangeRateEUR = rates.EUR;

        switch (initialCurrency) {
            case CurrencyEnum.USD:
                baseUAHPrice = initialPrice * exchangeRateUSD;
                break;
            case CurrencyEnum.UAH:
                baseUAHPrice = initialPrice;
                break;
            case CurrencyEnum.EUR:
                baseUAHPrice = initialPrice * exchangeRateEUR;
                break;
            default:
                throw new ApiError(
                    "Wrong currency",
                    StatusCodesEnum.BAD_REQUEST,
                );
        }

        return {
            priceUAH: Number(baseUAHPrice.toFixed(2)),
            priceUSD: Number((baseUAHPrice / exchangeRateUSD).toFixed(2)),
            priceEUR: Number((baseUAHPrice / exchangeRateEUR).toFixed(2)),
            exchangeRate: {
                EUR: Number(exchangeRateEUR.toFixed(2)),
                USD: Number(exchangeRateUSD.toFixed(2)),
                date: rates.date,
            },
        };
    }
}

export const currencyService = new CurrencyService();
