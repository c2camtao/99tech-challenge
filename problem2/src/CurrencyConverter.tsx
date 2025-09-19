import React, { useState, useEffect } from 'react';

interface Currency {
  code: string;
  name: string;
}

const mockCurrencies: Currency[] = [
  { code: 'USD', name: 'United States Dollar' },
  { code: 'EUR', name: 'Euro' },
  { code: 'GBP', name: 'British Pound' },
  { code: 'JPY', name: 'Japanese Yen' },
  { code: 'CAD', name: 'Canadian Dollar' },
  { code: 'AUD', name: 'Australian Dollar' },
];

// Mock API call
const fetchExchangeRate = (
  fromCurrency: string,
  toCurrency: string
): Promise<number> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const rates: { [key: string]: { [key: string]: number } } = {
        USD: { EUR: 0.92, GBP: 0.79, JPY: 156.83, CAD: 1.37, AUD: 1.51 },
        EUR: { USD: 1.09, GBP: 0.86, JPY: 170.6, CAD: 1.49, AUD: 1.64 },
        GBP: { USD: 1.27, EUR: 1.16, JPY: 197.7, CAD: 1.73, AUD: 1.9 },
        JPY: {
          USD: 0.0064,
          EUR: 0.0059,
          GBP: 0.0051,
          CAD: 0.0087,
          AUD: 0.0096,
        },
        CAD: { USD: 0.73, EUR: 0.67, GBP: 0.58, JPY: 114.4, AUD: 1.1 },
        AUD: { USD: 0.66, EUR: 0.61, GBP: 0.53, JPY: 104.7, CAD: 0.91 },
      };
      resolve(rates[fromCurrency]?.[toCurrency] || 1); // Default to 1 if no rate found (e.g., same currency)
    }, 500); // Simulate network delay
  });
};

const CurrencyConverter: React.FC = () => {
  const [sourceAmount, setSourceAmount] = useState<number>(1);
  const [destinationAmount, setDestinationAmount] = useState<number>(0);
  const [fromCurrency, setFromCurrency] = useState<string>('USD');
  const [toCurrency, setToCurrency] = useState<string>('EUR');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const convertCurrency = async () => {
      if (fromCurrency === toCurrency) {
        setDestinationAmount(sourceAmount);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const rate = await fetchExchangeRate(fromCurrency, toCurrency);
        setDestinationAmount(sourceAmount * rate);
      } catch (error) {
        console.error('Currency conversion error:', error);
        setError('Failed to fetch exchange rate.');
        setDestinationAmount(0);
      } finally {
        setLoading(false);
      }
    };

    convertCurrency();
  }, [sourceAmount, fromCurrency, toCurrency]);

  const handleSourceAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setSourceAmount(isNaN(value) ? 0 : value);
  };

  return (
    <div className="mx-auto mt-10 max-w-md rounded-lg bg-white p-6 shadow-xl">
      <h2 className="mb-6 text-center text-2xl font-bold text-gray-800">
        Currency Converter
      </h2>

      {error && (
        <div
          className="relative mb-4 rounded border border-red-400 bg-red-100 px-4 py-3 text-red-700"
          role="alert"
        >
          {error}
        </div>
      )}

      <div className="mb-6 grid grid-cols-1 gap-4">
        <div>
          <label
            htmlFor="sourceAmount"
            className="block text-sm font-medium text-gray-700"
          >
            Amount
          </label>
          <input
            type="number"
            id="sourceAmount"
            className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            value={sourceAmount}
            onChange={handleSourceAmountChange}
            min="0"
          />
        </div>

        <div>
          <label
            htmlFor="fromCurrency"
            className="block text-sm font-medium text-gray-700"
          >
            From
          </label>
          <select
            id="fromCurrency"
            className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            value={fromCurrency}
            onChange={(e) => setFromCurrency(e.target.value)}
          >
            {mockCurrencies.map((currency) => (
              <option key={currency.code} value={currency.code}>
                {currency.name} ({currency.code})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="toCurrency"
            className="block text-sm font-medium text-gray-700"
          >
            To
          </label>
          <select
            id="toCurrency"
            className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            value={toCurrency}
            onChange={(e) => setToCurrency(e.target.value)}
          >
            {mockCurrencies.map((currency) => (
              <option key={currency.code} value={currency.code}>
                {currency.name} ({currency.code})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="text-center text-lg font-semibold text-gray-800">
        {loading ? (
          <div className="flex items-center justify-center">
            <svg
              className="mr-3 -ml-1 h-5 w-5 animate-spin text-indigo-500"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            Converting...
          </div>
        ) : (
          <p>
            {sourceAmount} {fromCurrency} ={' '}
            <span className="text-indigo-600">
              {destinationAmount.toFixed(2)}
            </span>{' '}
            {toCurrency}
          </p>
        )}
      </div>
    </div>
  );
};

export default CurrencyConverter;
