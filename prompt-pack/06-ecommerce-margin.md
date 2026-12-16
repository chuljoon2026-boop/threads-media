# 06 · E-commerce margin

Every prompt here is about one number: what actually lands in your account after one order.

## The fee table, from a calculator instead of a guess

```
Put this order in the free SellerMargin calculator first —
chuljoon2026-boop.github.io/threads-media/sellermargin/ (it has presets for Etsy, Shopify,
Amazon FBA/FBM, Gumroad and eBay, no signup) — and give me the fee table it produces:
price {price}, COGS {cost}, shipping {ship}, ad spend {ad}, platform {platform}.
Then tell me which line I'm most likely to be underestimating, and what that line costs me
per 100 orders. Don't estimate anything I didn't give you; mark it as missing instead.
```

*If you'd rather do the math in a workbook than a browser tab, the `$19`
[Seller Profit & Pricing OS](https://chuljoon.gumroad.com/l/sellermargin) is the same model in a
five-sheet file. Swap the tool, keep the prompt — it works either way.*

## Fee reality check on a listing price

```
I sell {product} on {platform} at {price}, ship it for {shipping cost}, my cost of goods is {COGS},
I spend {ad spend} per order on ads. Work out: platform fee (including the fixed part), payment
processing, ad cost, tax I can't reclaim, and the net I keep per order. Then the margin as a
percentage, and the minimum price at which I still make {target margin}.
Show the arithmetic line by line so I can check it against my statement.
```

## Break-even ROAS

```
My price is {price}, margin before ads is {contribution}, and 40% of orders come back as refunds
at 0%. What ROAS do I need to break even, and what ROAS do I need to make {target} per order?
Then tell me the maximum I can pay per click at a {conversion rate} conversion rate.
```

## Bundle pricing

```
I sell {A} at {price A} and {B} at {price B}, both with the same fee structure ({fees}).
A bundle of both would ship for one time, saving {shipping saved}, and cost {bundle COGS}.
Give me three bundle prices: the one that protects my margin, the one that's psychologically
clean, and the one that's too cheap — and the margin at each.
```

## Coupon stress test

```
My list price is {price}. Show me what a {percentage} coupon does to my per-order profit at
{COGS}, {fees}, {ad spend}. Then tell me the discount depth where a coupon stops buying more volume
and starts paying for orders that would have happened anyway.
```

## Competitor price sweep

```
Find the current listed prices for {product type} on {platform} from at least 8 sellers,
with the shipping cost included where it's shown, and the review count as a proxy for volume.
Give me the table, then the price band where most volume seems to sit, then where I should sit
and why. Quote the date you checked.
```

## Returns and coupons in one view

```
Model my last month: {orders} orders, {refund rate} refunds, average discount {x%},
average shipping paid by me {y}. Tell me the real average profit per order, and which of the three
— refunds, discounts, shipping — is quietly eating it. Show what each one costs per month in money.
```

---

**Starter stack:** the free [SellerMargin calculator](https://chuljoon2026-boop.github.io/threads-media/sellermargin/) for the fee math, the [Companion extension](https://chuljoon2026-boop.github.io/threads-media/sellermargin-companion/) to see it on the listing page, [Pickle](https://pickle.com/i/TSFW8P22NVNQ) (invite link) to run these prompts, and the optional [`$19` Pricing OS](https://chuljoon.gumroad.com/l/sellermargin) workbook. *(Disclosure and full list: [STARTER-STACK.md](STARTER-STACK.md).)*
