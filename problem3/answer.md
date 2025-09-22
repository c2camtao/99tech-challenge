# Problem 3: Messy React

## Problem

Find all the inefficiencies and anti-patterns in this block of React code

```ts
interface WalletBalance {
  currency: string;
  amount: number;
}
interface FormattedWalletBalance {
  currency: string;
  amount: number;
  formatted: string;
}

interface Props extends BoxProps {

}
const WalletPage: React.FC<Props> = (props: Props) => {
  const { children, ...rest } = props;
  const balances = useWalletBalances();
  const prices = usePrices();

	const getPriority = (blockchain: any): number => {
	  switch (blockchain) {
	    case 'Osmosis':
	      return 100
	    case 'Ethereum':
	      return 50
	    case 'Arbitrum':
	      return 30
	    case 'Zilliqa':
	      return 20
	    case 'Neo':
	      return 20
	    default:
	      return -99
	  }
	}

  const sortedBalances = useMemo(() => {
    return balances.filter((balance: WalletBalance) => {
		  const balancePriority = getPriority(balance.blockchain);
		  if (lhsPriority > -99) {
		     if (balance.amount <= 0) {
		       return true;
		     }
		  }
		  return false
		}).sort((lhs: WalletBalance, rhs: WalletBalance) => {
			const leftPriority = getPriority(lhs.blockchain);
		  const rightPriority = getPriority(rhs.blockchain);
		  if (leftPriority > rightPriority) {
		    return -1;
		  } else if (rightPriority > leftPriority) {
		    return 1;
		  }
    });
  }, [balances, prices]);

  const formattedBalances = sortedBalances.map((balance: WalletBalance) => {
    return {
      ...balance,
      formatted: balance.amount.toFixed()
    }
  })

  const rows = sortedBalances.map((balance: FormattedWalletBalance, index: number) => {
    const usdValue = prices[balance.currency] * balance.amount;
    return (
      <WalletRow 
        className={classes.row}
        key={index}
        amount={balance.amount}
        usdValue={usdValue}
        formattedAmount={balance.formatted}
      />
    )
  })

  return (
    <div {...rest}>
      {rows}
    </div>
  )
}
```

## Answer

- `Props` extends `BoxProps`, this suggest that there might be an usage of `Box` component but wasn't there in the component

- `children` was declared but not use

- `WalletBalance` interface doesn't have `balance` but it was used in multiple places

- `lhsPriority` doesn't exist at line 39, it probably should be `balancePriority`

- This filtering logic doesn't make sense because it's only return zero or negative results

```ts
		  if (lhsPriority > -99) {
		     if (balance.amount <= 0) {
		       return true;
		     }
		  }
```

- `sortedBalance` hook dependencies array contains `prices` but doesn't use it in its logic, maybe the map part to calculate `usdValue` and `formatted` should be here as well, but in that case the `useMemo` is redundant since `balances` and `prices` are the only thing changing here so doesn't matter to cache them

- `getPriority` take a parameter with `any` type which doesn't contribute to the type safety.

- `formattedBalances` was declared but not use, instead `sortedBalances` is used instead but the logic access `formatted` property, this suggest confusion between these 2 variables

- `formattedBalances` logic use `toFixed()` method but calling this method without a parameter will round the input which isn't accurate for wallet balance, it should be supplied with a number of decimal places, or using `Intl.NumberFormat`

- This component map use `index` as key which isn't as efficient as a concrete key, it should've used `balance.currency` instead

```ts
      <WalletRow 
        className={classes.row}
        key={index}
        amount={balance.amount}
        usdValue={usdValue}
        formattedAmount={balance.formatted}
      />
```

- Depends on the context but `prices[balance.currency]` should be checked for undefined, just a nice to have

- There are a few things that their declaration are not in the code but assume they are declared somewhere else

- Code style: the rows map is declared above the return, this costs extra mental space when reading what's this component output because reader have to scroll up. For a short component like this it doesn't seem much but if the component grow, moving up and down can become tiresome.

### Improved version

```ts
type Blockchain = "Osmosis" | "Ethereum" | "Arbitrum" | "Zilliqa" | "Neo"| string;

interface WalletBalance {
  currency: string;
  amount: number;
  blockchain: Blockchain
}

interface FormattedWalletBalance extends WalletBalance {
  formattedAmount: string;
  usdValue: number;
}

const getPriority = (blockchain: BlockChain): number => {
  switch (blockchain) {
    case "Osmosis":
      return 100;
    case "Ethereum":
      return 50;
    case "Arbitrum":
      return 30;
    case "Zilliqa":
    case "Neo":
      return 20;
    default:
      return -99;
  }
};

interface Props extends BoxProps {}

const WalletPage: React.FC<Props> = (prop: Props) => {
  const balances: WalletBalance[] = useWalletBalances();
  const prices = usePrices();

  const sortedBalancesWithFormat: FormattedWalletBalance[] = balances
    .filter((b) => getPriority(b.blockchain) > -99 && b.amount > 0)
    .sort((a, b) => getPriority(b.blockchain) - getPriority(a.blockchain))
    .map((balance) => {
      const usdValue = (balance.currency in prices) ? prices[balance.currency] * balance.amount : null;
      const formattedAmount = balance.amount.toFixed(2);
      return { ...balance, formattedAmount, usdValue };
    });

  return (
    <div {...prop}>
      {sortedBalancesWithFormat.map((balance) => {
        return (
          <WalletRow
            key={balance.currency}
            className={classes.row}
            amount={balance.amount}
            usdValue={balance.usdValue}
            formattedAmount={balance.formattedAmount}
          />
        );
      })}
    </div>
  );
};

export default WalletPage;
```