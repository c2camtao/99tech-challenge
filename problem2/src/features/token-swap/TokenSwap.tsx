import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowUpDown } from 'lucide-react';
import TokenSelector from '../../components/TokenSelector';

interface Price {
  currency: string;
  price: number;
}

const SwapForm: React.FC = () => {
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [tokens, setTokens] = useState<string[]>([]);
  const [fromToken, setFromToken] = useState<string>('');
  const [toToken, setToToken] = useState<string>('');
  const [fromAmount, setFromAmount] = useState<string>('');
  const [estimatedTo, setEstimatedTo] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    const fetchPrices = async () => {
      const res = await fetch('https://interview.switcheo.com/prices.json');
      const data: Price[] = await res.json();

      const map: Record<string, number> = {};
      data.forEach((item) => (map[item.currency] = item.price));

      setPrices(map);
      setTokens(Object.keys(map));
      if (Object.keys(map).length > 1) {
        setFromToken(Object.keys(map)[0]);
        setToToken(Object.keys(map)[1]);
      }
    };

    fetchPrices();
  }, []);

  useEffect(() => {
    if (
      !fromToken ||
      !toToken ||
      !fromAmount ||
      isNaN(Number(fromAmount)) ||
      Number(fromAmount) <= 0
    ) {
      setEstimatedTo(0);
      return;
    }
    const fromPrice = prices[fromToken];
    const toPrice = prices[toToken];
    if (fromPrice && toPrice) {
      const est = (parseFloat(fromAmount) * fromPrice) / toPrice;
      setEstimatedTo(est);
    }
  }, [fromAmount, fromToken, toToken, prices]);

  const handleSwap = async () => {
    if (!fromAmount || !fromToken || !toToken) return;
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000)); // mock delay
      toast(
        `Swapped ${fromAmount} ${fromToken} for ~${estimatedTo.toFixed(6)} ${toToken}`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mx-auto mt-10 max-w-md space-y-4 p-6 shadow-lg">
      <h2 className="text-center text-xl font-bold">Swap Tokens</h2>

      <div className="flex items-center gap-2">
        <TokenSelector
          tokens={tokens}
          value={fromToken}
          onChange={setFromToken}
          exclude={toToken}
        />
        <Input
          type="number"
          placeholder="0.0"
          value={fromAmount}
          onChange={(e) => setFromAmount(e.target.value)}
          className="flex-1"
          min="0"
        />
      </div>

      <div className="flex justify-center">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => {
            const tmp = fromToken;
            setFromToken(toToken);
            setToToken(tmp);
          }}
        >
          <ArrowUpDown className="h-5 w-5" />
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <TokenSelector
          tokens={tokens}
          value={toToken}
          onChange={setToToken}
          exclude={fromToken}
        />
        <div className="flex-1 text-right text-lg text-gray-700">
          {estimatedTo > 0 ? estimatedTo.toFixed(6) : '0.0'}
        </div>
      </div>

      <Button
        className="w-full cursor-pointer"
        disabled={estimatedTo <= 0 || loading}
        onClick={handleSwap}
      >
        {loading ? 'Swapping...' : 'Swap'}
      </Button>
    </Card>
  );
};

export default SwapForm;
