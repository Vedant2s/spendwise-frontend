import axiosClient from './axiosClient';

export const getCurrencyPreference = async () => {
    const response = await axiosClient.get("/users/me/preferences");
    return response.data;
};

export const getPreferredCurrencyCode = (preference) => {
    const candidates = [
        preference,
        preference?.currency,
        preference?.preferredCurrency,
        preference?.preference,
        preference?.preference?.currency,
    ];

    for (const candidate of candidates) {
        if (typeof candidate === "string" && candidate.trim()) {
            return candidate.trim();
        }

        if (candidate && typeof candidate === "object") {
            const code =
                candidate.currencyCode ||
                candidate.preferredCurrencyCode ||
                candidate.code ||
                candidate.currency ||
                candidate.name;

            if (typeof code === "string" && code.trim()) {
                return code.trim();
            }
        }
    }

    return "USD";
};

export const setCurrencyPreference = async (data) => {
    const response = await axiosClient.patch("/users/me/preferences", data);
    return response.data;
};