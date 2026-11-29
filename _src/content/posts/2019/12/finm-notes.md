---
title: "Notes on MSFM"
date: 2019-12-04
---

# <span id="nav">Navigation</span>
[01. Portfolio Theory](#01)
[02. Option Theory](#02)
[03. Stochastic Calculus](#03)
[04. Credit Risk Model](#04)
[05. Foreign Exchange](#05)
[06. C++](#06)


<br />

# <span id="01">Portfolio Theory</span> <sup>[&#8634;](#nav)</sup>
# Portfolio Diversification
## Two-Asset Portfolio
Consider an investment portfolio $V$ on two assets:

$$ P = wB + (1-w)S $$

We can calculate the mean and variance of the return on the portfolio, based on the mean and variance of the return on each asset.

$$\begin{align}
\mu_p &= w\mu_b + (1-w)\mu_s \\
\sigma^2_p &= w^2\sigma^2_b + (1-w)^2\sigma^2_s + 2w(1-w)\rho\sigma_s\sigma_b
\end{align}$$

We can see that if $\rho<1$, we have `diversification`, where $\mu_p$ is linear in the portfolio allocation $w$ while the standard deviation is `convex`.

$$\begin{align} \mu_p &= w\mu_b + (1-w)\mu_s \\
\sigma_p &< w\sigma_b + (1-w)\sigma_s \end{align}$$  

When $\rho=-1$, the portfolio variance can be as small as desired. If we set $w=\sigma_s/(\sigma_b+\sigma_s)$ then $\sigma_p=0$ and the portfolio becomes riskless.

In this following chart we can see a two-asset portfolio return volatility plotted against different weights and correlation.

<img src="01_portfolio_theory/portfolio-theory-img1.png" height=350 alt="img1.png">

We see that to as long as the correlation is not perfect between the two assets, there exist a weight that would minimize the portfolio variance (not taking portfolio return into consideration, yet)


## Multi-Asset Portfolio
Consider $n$ assets with return volatility $\sigma_i$ and covariance $\sigma_{i, j}$. Let $w^i$ denote the allocation to asset $i$. Then the variance of portfolio return becomes:

$$ \sigma^2_{p} = \sum_{j=1}^n\sum_{i=1}^nw^iw^j\sigma_{i, j} \\
\text{or simply, } \boldsymbol{w'\Sigma w}$$

In the case of an equally-weighted portfolio with $w^i=1/n$.

$$ \sigma^2_p = \dfrac{1}{n^2}\sum_{i=1}^n\sigma_i^2 + \dfrac{1}{n^2}\sum_{j \neq i}\sum_{i=1}^n\sigma_{i, j} $$

We define:

$$ \textbf{avg_ret_vol} := \dfrac{1}{n}\sum_{i=1}^n\sigma_i^2 \\
\textbf{avg_ret_cov} := \dfrac{1}{n^2-n}\sum_{j \neq i}\sum_{i=1}^n\sigma_{i, j} $$

Therefore,

$$\sigma^2_p = \dfrac{1}{n}\textbf{avg_ret_vol} + \dfrac{n-1}{n}\textbf{avg_ret_cov} \\
\text{and that } \lim_{n\rightarrow \infty} \sigma^2_p = \textbf{avg_ret_cov}$$

We conclude that in a `equally weighted portfolio` (or a diversified portfolio where $\lim_{n\rightarrow\infty}w^i=0$) with a `large` number of assets,
* the individual asset return variances become unimportant to the portfolio return variance
* the portfolio variance instead now depends on the `average covariances` between the assets.

Here, the average return covariance is the `systematic risk` that cannot be eliminated through diversification, whereas the average return volatility is the `idiosyncratic risk` that is diversifiable.

Note that complete diversification ($\sigma^2_p=0$) is achieved when:
* $\textbf{avg_ret_cov}=0$ and $n\rightarrow 0$ for a multi-asset portfolio
* $\rho=-1$ for a two-asset portfolio


# Mean-Variance Frontier
In a mean-variance space, the set of all possible portfolio with $n$ assets form a `convex set`. The bounday of this set is known as the `mean-variance frontier` and forms a parabola.

<img src="01_portfolio_theory/portfolio-theory-img2.png" height=350 alt="img2.png">

The top half of the MV frontier is the set of `efficient MV portfolios` which maximize mean return given return variance.

Let us define $\boldsymbol{r}$ as the random variable vector of asset returns on $n$ assets:

$$\begin{align} \boldsymbol{\mu} &= \mathbb{E}[\boldsymbol{r}] \\
\boldsymbol{\Sigma} &= var[\boldsymbol{r}] =\mathbb{E}[(\boldsymbol{r}-\boldsymbol{\mu})(\boldsymbol{r}-\boldsymbol{\mu})']
\end{align}$$

A particular portfolio is defined by the weights assigned to various assets, and we denote the weights vector $\boldsymbol{w}$. The portfolio return $r_p$ is also a random variable, where:

$$\begin{align}
r_p &= \boldsymbol{w'r} \\
\mu_p &= \mathbb{E}[r_p] = \boldsymbol{w'\mu} \\
\sigma^2_p &= var[r_p] = \boldsymbol{w'\Sigma w}
\end{align}$$

Also,

$$ cov(\boldsymbol{r}, r_p) = cov(\boldsymbol{r}, \boldsymbol{w'r})  = \boldsymbol{\Sigma w} $$


## The GMV and Tangent Portfolios
The `Global Minimum Variance` (GMV) portfolio has the `lowest return variance` among all possible portfolios, characterized by the leftmost point on the MV frontier. It can be constructed with weight $\boldsymbol{w}_v$ which minimizes the objective function $\boldsymbol{w'\Sigma w}$ under the constraint of $\boldsymbol{w'1}=1$:

$$ \boldsymbol{w}_v := \dfrac{1}{\boldsymbol{1'\Sigma^{-1}\mu}} \boldsymbol{\Sigma^{-1}1} $$

The `Tangent` portfolio is a portfolio $\boldsymbol{w}_t$ with the `highest mean/variance ratio` among all possible portfolios, characterized by the point that is tangent to the MV frontier and going through the origin:

$$ \boldsymbol{w}_t := \dfrac{1}{\boldsymbol{1'\Sigma^{-1}\mu}} \boldsymbol{\Sigma^{-1}\mu} $$

<img src="01_portfolio_theory/portfolio-theory-img3.png" height=350 alt="img3.png">


## The MV Portfolio
It turns out that any portfolios on the efficient MV frontier can be constructed based off a linear combination of the GMV and tangent portfolios, which solves the following optimization:

$$\text{given }\mu_p \\
\text{minimizes }\boldsymbol{w'\Sigma w} \\
\text{s.t. } \boldsymbol{w'\mu}=\mu_p \\
\text{and } \boldsymbol{w'1}=1$$

Thus a portfolio $\boldsymbol{w}^{\ast}$ is a `MV portfolio` if and only if there exists $\delta$ such that:

$$ \boldsymbol{w}^{\ast} = \delta\boldsymbol{w}_t + (1-\delta)\boldsymbol{w}_v $$

Consider `MV investors` that only focus on the mean and variance of a portfolio, then such investors will only hold MV portfolios (which are linear combination of two funds only).


## Excess Return with Risk-Free Asset
Consider the existence of a risk-free asset with return $r_f$ that has zero variance and correlation with other assets. The `mean excess return` is defined as:

 $$ \tilde{\boldsymbol{\mu}} = \boldsymbol{\mu-1}r_f $$

And the mean excess return of a portfolio with weight $\boldsymbol{w}$ is:

$$ \tilde{\mu}_p = \boldsymbol{w'}\tilde{\boldsymbol{\mu}}$$

Since the risk-free asset has no variance, the return variance of the portfolio is still $\boldsymbol{w'\Sigma\ w}$

A `MV portfolio` with a risk-free asset is a vector $\boldsymbol{w}^{\ast}$ which solves the following optimization:

$$\text{given }\tilde{\mu}_p \\
\text{minimizes }\boldsymbol{w'\Sigma w} \\
\text{s.t. } \boldsymbol{w'\tilde{\mu}}=\tilde{\mu}_p$$

Note that the constraint that weights sum up to $1$ is now dropped, with the inclusion of the risk-free asset.

Thus a portfolio $\boldsymbol{w}^{\ast}$ with mean excess return $\tilde{\mu}_p$ is a `MV portfolio` with a risk-free asset if:

$$ \boldsymbol{w}^{\ast} = \tilde{\delta}\boldsymbol{w}_t $$

Where,

$$ \boldsymbol{w}_t := (\dfrac{1}{\boldsymbol{1'\Sigma^{-1}\tilde{\mu}}}) \boldsymbol{\Sigma^{-1}\tilde{\mu}} \\
\text{and } \tilde{\delta} = (\dfrac{\boldsymbol{1'\Sigma^{-1}\tilde{\mu}}}{\boldsymbol{\tilde{\mu}'\Sigma^{-1}\tilde{\mu}}})\tilde{\mu}_p$$

This result show that with a risk-free asset, any MV portfolio simply contains a position in the tangency portfolio $\boldsymbol{w}_t$ and a position in the risk-less asset (a.k.a the `Two Fund Separation`).

Interesting facts w.r.t. the tangency portfolio $\boldsymbol{w}_t$:
* $\boldsymbol{w}_t$ is the `unique` portfolio that is on both the risky and risk-less MV frontiers
* $\boldsymbol{w}_t$ is the point on the `risky MV frontier` at which the tangency line goes through point (0, risk-free rate).

<img src="01_portfolio_theory/portfolio-theory-img4.png" height=350 alt="img4.png">

## Sharpe Ratio
We define the `Sharpe ratio` (SR) of a portfolio $\boldsymbol{w}$ as:

$$ \text{Sharpe Ratio}(\boldsymbol{w}) = \dfrac{\tilde{\mu_p}}{\sigma_p} $$

Therefore, the tangency portfolio $\boldsymbol{w}_t$ is the portfolio on the risky MV frontier with the maximum Sharpe ratio.

$$ \text{Sharpe Ratio}(\boldsymbol{w}^{\ast}) = \sqrt{\boldsymbol{\tilde{\mu}'\Sigma^{-1}\tilde{\mu}}} $$

On the risk-free efficient MV frontier (a.k.a the `Capital Market Line`) all portfolio has the same SR the tangency portfolio, since the frontier itself is a straight line.


## Sortino Ratio
The `Sortino ratio` improves upon the Sharpe ratio by penalizing the down-side volatility only.

$$ \text{Sortino Ratio}(\boldsymbol{w}) = \dfrac{\tilde{\mu_p}}{\sigma_p^{down}} $$


# Linear Factor Model
Based on the First Fundamental Theorem of Asset Pricing, given no arbitrage there exists a risk neutral probability measure $\mathbb{P}$ and a change of measure $m$ (R-N derivative) such that for any tradable asset $i$,

$$ r_f = \mathbb{E}[r_i] = \text{E}[mr_i] $$

***proposition*** $m$ is a linear function of $r_t$:

$$\begin{align}
m &= a + br_t \\
&= 1 - (r_t - \text{E}[r_t])\dfrac{\text{E}[r_t - r_f]}{var[r_t]}
\end{align}$$

Such that all portfolio returns have a `factor-beta` representation w.r.t. the tangency portfolio,

$$\text{E}[\tilde{r}_i] = \beta_{p, t}\text{E}[\tilde{r}_t] \\
\text{where }\beta_{i, t} := \dfrac{cov[\tilde{r}_i, \tilde{r}_t]}{var[\tilde{r}_t]}$$

By mathematical identity, this will hold in sample exactly.

***proof*** Consider the tangency portfolio from the risk-free MV frontier:
$$ \boldsymbol{w}_t = \boldsymbol{\Sigma^{-1}\tilde{\mu}}\dfrac{1}{\phi} $$

Therefore,
$$ \tilde{\mu}_t = \boldsymbol{w}_t\boldsymbol{\tilde{\mu}} =  \boldsymbol{\tilde{\mu}'\Sigma^{-1}\tilde{\mu}}\dfrac{1}{\phi} $$

And since,
$$var[\tilde{r}_t] = \boldsymbol{w_t'\Sigma w_t} $$

We can show that,
$$\phi = \dfrac{\tilde{\mu}_t}{var[\tilde{r}_t]} $$

In addition, the covariance can be shown as,

$$\begin{align} cov[\tilde{r}_i, \tilde{r}_t] &= \boldsymbol{w_i'\Sigma w_t} = \mu_i\dfrac{1}{\phi}
\end{align}$$

Thus,

$$\tilde{\mu}_i = cov[\tilde{r}_i, \tilde{r}_t]\phi = \beta_{i, t}\tilde{\mu}_t \;\;\text{q.e.d.}$$


## Genaralization
The factor-beta representation is not unique to the tengancy portfolio. In fact, it holds for any arbitraty `MV portfolio`, $\boldsymbol{w}^{\ast}$

$$ \text{E}[\tilde{r}_i] = \beta_{i, \ast}\text{E}[\tilde{r}^{\ast}] $$

We will focus on the tangancy portfolio, W.L.O.G.


## Practical Consideration
The factor-beta representation seems to provde a way to estimate the mean return for any given portfolio. However, it difficult to calculate the tangency weight $\boldsymbol{w}_t$ in practice, due to either circularity (direct estimation) or imprecision (inverting $\boldsymbol{\Sigma})$

The `Linear Factor Model` makes an assumption regarding the identify of the tangency portfolio, which avoids the issues stated above.

The LFM assumed tangency portfolio is only used for `the pricing of expected returns`. However, additional assumptions can be made regarding investor's MV preference, such that the assumed tangency portfolio will also be used in actual `asset allocation`.


## CAPM
The most famous LFM is the `Capital Asset Pricing Model`, which assumes a value-weighted market portfolio of all available assets as the tangency portfolio.

$$ \text{E}[\tilde{r}_i] = \beta_{i, M}\text{E}[\tilde{r}_M] \\
\text{where }\beta_{i, M} := \dfrac{cov[\tilde{r}_i, \tilde{r}_M]}{var[\tilde{r}_M]}$$

The CAPM is a relative pricing formula, which states that the expected return of any asset can be expressed as the sum of the risk-free rate and a portion of the `market risk premium`. In other words, it says that the `expected excess return/risk premium` of an asset is proportional to the market risk premium. The $\beta$ factor is estimated based on regression. CAPM also assets that market beta is the `only` risk associated with higher average returns, and that volatility, skewness, and other covariances do not matter in determining risk premium.

We can also re-write the formula as follow:

$$ \dfrac{\text{E}[\tilde{r}_i]}{\sigma_i} = \rho_{i, M}\dfrac{\text{E}[\tilde{r}_M]}{\sigma_M} \\
SR_i = \rho_{i, M}SR_M$$

This shows that the Sharpe ratio earned on an asset depends only on the correlation between asset return and market returns.



There are two ways to derive CAPM:
1. If we assume that `returns` are jointly normal, then the mean and variance are the sufficient statistics for the return distribution, and thus every investor holds a portfolio on the risk-less MV frontier, which is a combination of the tangency portfolio and the risk-free asset. Therefore aggregating across all investors, the market portfolio of all investments is the tangency portfolio.
2. If we do not assume jointly normal returns, but instead that investors only care about mean and variance of returns. In this case all investor will also choose MV portfolios, and therefore CAPM holds.


## Treynor's Ratio
$$ \text{Treynor Ratio}_i = \dfrac{\text{E}[\tilde{r}_i]}{\beta_{i, M}} $$


## Fama-French Model
The `Fama-French 3-factor model` is a well-known multi-factor models:

$$ \text{E}[\tilde{r}_i] = \beta_{i, M}\text{E}[\tilde{r}_M] + \beta_{i, s}\text{E}[\tilde{r}_s] + \beta_{i, v}\text{E}[\tilde{r}_v] $$

Where $\tilde{r}_M$ is the excess market return as in CAPM, $\tilde{r}_s$ is a portfolio that goes `long small stocks` and shorts large stocks, and $\tilde{r}_v$ is a portfolio that goes `long value` stocks (low market price per fundamental) and shorts growth stocks.

The FF model states that `beta` to value and small stocks earn premium, `NOT` `being` a value or small stock. In other words, the premium is earned on how a stock acts, not how it is classified.

Continue on L3

<br />


<br />

# <span id="02">Option Theory</span> <sup>[&#8634;](#nav)</sup>
This is a study note on the fundamental theory of the pricing of a `financial derivative`, whose payoff is defined in terms of an underlying asset. We hereby try to compute a consistent price of the derivative `in relative terms to` the market price of the underlying asset.

# Option Pricing Theory
We make our first assumption that the market is `frictionless`, by which we mean that:
* no transaction cost (commission, bid-ask spread, taxes)
* can hold negative asset (shortting) and there is no margin constraint
* can hold fractional asset
* no market impact from trading


## Arbitrage (Static Portfolio)
We assume that the market lives in a probability space $\mathbb{P}$ and it includes $N$ `tradable assets` with non-random time-$0$ prices and random time-$T$ prices:

$$\textbf{X}_t := (X^1_t, \dots, X^N_t)$$


A `static portfolio` is a vector of quantities, where each $\theta$ is non-random and constant in time:

$$\Theta := (\theta^1, \dots, \theta^N)$$

Thus the time-$t$ value of the static portfolio $\Theta$ is;

$$V_t := \Theta \cdot \textbf{X}_t$$

A static portfolio $\Theta$ is an `arbitrage` if its value $V_t$ satisfies that:

$$V_0 = 0 \text{, and both } \mathbb{P}[V_T \geq 0] = 1 \text{ and } \mathbb{P}[V_T > 0] > 0$$

Suppose portfolio $\Theta^a$ `super-replicates` portfolio $\Theta^b$, which means that $\mathbb{P}[V^a_T > V^b_T] = 1$. Then $V^a_0 \geq V^b_0$, otherwise arbitrage exists. Same goes if it is a `sub-replication`. Therefore, if $\Theta^a$ `replicate` $\Theta^b$, which menas that $\mathbb{P}[V^a_T = V^b_T] = 1$, then $V^a_0 = V^b_0$. This is called `the law of one price`.


## Assets
### Discount Bond
A `discount bond` $Z$ pays $1$ at maturity $T$. Given non-random interest rate $r_t$, the no-arbitrage price of the discount bond is:

$$Z_0 = 1/B_T = e^{-\int_0^Tr_tdt} \\
= e^{-rT} \text{ if r is constant}$$


### Forward Contract
A `forward contract` on $S_T$ with non-random delivery price $K$ obligates its holder to pay $K$ and receive $S_T$ at time $T$. The time-$0$ value of the forward contract is $S_0 - KZ_0$.

A `forward price` $F_0$ is `delivery price` such that the value of forward contract at time-$0$ is zero.

$$F_0 = S_0/Z_0\\
= S_0e^{-rT} \text{ if r is constant}$$


### European Call Option
An `European call option` gives its holder the right at time $T$ to pay $K$ and receive $S_T$. A call has payoff $(S_T-K)^+$, and it is `in the money` if $S_t>K$ at time $t\leq T$.

The time-$0$ price $C_0$ of a call option satisfies:

$$(S_0-KZ_0)^+\leq C_0 \leq S_0$$

For strike $K_1<K_2$:

$$0\leq C_0(K_1) - C_0(K_2) \leq (K_2 - K_1)Z_0 \\
\text{this can be proved by bull call spread}$$


### European Put Option
An `European put option` gives its holder the right at time $T$ to pay $S_T$ and receive $K$. A put has payoff $(K-S_T)^+$, and it is `in the money` if $S_t<K$ at time $t\leq T$.

The time-$0$ price $P_0$ of a put option satisfies:

$$(KZ_0 - S_0)^+\leq P_0 \leq KZ_0$$

For strike $K_1<K_2$:

$$0\leq C_0(K_2) - C_0(K_1) \leq (K_2 - K_1)Z_0$$

In addition,

$$P_0(K_1)\leq \dfrac{K_1}{K_2}P_0(K_2) \leq P_0(K_2) $$


### Put-Call Parity
$$ C_0 - P_0 = S_0 - KZ_0 $$


# Binomial Tree
We can create a `replicating portfolio` to calculate the value of a call option under a simple binomial tree:

$$C_0 = \alpha + \beta S_0 $$

Where,

$$\begin{align}
\alpha e^{rT} + \beta s_u &= c_u\\
\alpha e^{rT} + \beta s_d &= c_d
\end{align}$$

And,

$$\beta = \dfrac{c_u - c_d}{s_u - s_d} \\
\text{and, } \alpha=e^{-rT}(c_d - \beta s_d) $$

Plugging in $\alpha$ and $\beta$:

$$ C_0 = e^{-rT}(p_uc_u + p_dc_d) \\
\text{where } p_u := \dfrac{S_0e^{rT} - s_d}{s_u - s_d} \text{, and } p_d := \dfrac{s_u - s_0e^{rT}}{s_u - s_d} $$

We can interpret $p_u$ and $p_d$ as probabilities that construct a risk-neutal measure $\mathbb{P}$ and that:

$$C_0 = e^{-rT}\mathbb{E}C_T $$


# The Fundamental Theorem
`The fundamental theorem of asset pricing` states that:

> no arbitrage

if and only if:

> there exists a probability measure $\mathbb{P}$ equivalent to P such that the discounted prices of all tradable assets are martingales w.r.t. $\mathbb{P}$

The proof can be summarized as two ideas:
* $\exists\ M.G. \mathbb{P} \rightarrow \text{no arb}$:
    > *a martingale is the cumulative P&L from betting on zero-*$\mathbb{E}$ *games, which is always zero no matter how you vary your bet size across games and time. you cannot riskless make something from nothing.*
* $\text{no arb} \rightarrow \exists\ M.G. \mathbb{P} $:
    > *the* $\mathbb{P}$ *probability of an event is simply the* ***price*** *of an asset that pays 1 unit of B iff that event happen*


# Risk-Neutral Measure
The physical probability is not accurate in evaluating a payoff's true market price. Considering a 50/50 coin flip worth $1M$ or nothing. Using physical probability the price will be $500K$.

However, the actual `market` price would be different. If the market is risk-adverse, the price would be lower, say $300K$. We can view it as this market represents a risk-neutral measure where the down move has higher risk-neutral probabilities than up move.

We can see that the risk-neutral probability `is` price, that the risk-neutral probability of an event is the price of one-unit payout contingent on the event. Taking a risk-neutral expectation is the same as pricing by replication.  



# Radon-Nikodym derivative
In a discrete settings with outcomes $\{\omega_1\,\dots ,\omega_n\}$, the relatioship between the risk-neutral measure and physical measure $P$ can be expressed by the `Radon-Nikodym Derivative`, or liklehood ratio:

$$ \mathbb{P}(\omega) = LR * P(\omega) $$

The LR is typically larger in bad states than good states, reflecting the price margin on adverse events.


# The Second Fundamental Theorem
A market is said to be `complete` if every random variable $Y_T$ can be replicated by a static portfolio $\Theta$.

`The second fundamental theorem of asset pricing` states that:

> a no arbitrage market is complete

if and only if:

> there exists a **unqiue** measure $\mathbb{P}$ equivalent to P such that the discounted prices of all tradable assets are martingales w.r.t. $\mathbb{P}$


# Trading Strategy
A `filtration` $\{\mathcal{F}_t\}$ represents all information revealed at or before time $t$. A stochastic process $X$ is `adapted` to $\{\mathcal{F}_t\}$ if $X_t$ is $\mathcal{F}_t$-`measurable` for each $t$, meaning that the value of $X_t$ is determined by the information in $\mathcal{F}_t$.

A `trading strategy` is a sequence of static strategy $\Theta_t$ adapted to $\mathcal{F}_t$. A trading strategy is `self-financing` if for all $t>0$:

$$\Theta_{t-1}\cdot\textbf{X}_t = \Theta_t\cdot\textbf{X}_t \text{ with probability 1}$$

This implies that the change in the portfolio value is fully attributable to gains and losses in asset prices:

$$V_{t+1} - V_t = \Theta_t\cdot(\textbf{X}_{t+1} - \textbf{X}_t) \\
\text{or equivalently, } dV_t = \Theta_t\cdot d\textbf{X}_t$$

Therefore,

$$V_T - V_0 = \sum\Theta_t\cdot (\textbf{X}_{t+1} - \textbf{X_t}) \\
\text{or equivalently, } V_T - V_0 = \int_0^T\Theta_t\cdot d\textbf{X}_t$$

We define that a trading strategy $\Theta$ `replicates` a time-T payoff $X_T$ if it is `self-financing` and the value $V_T=X_T$. By the `law of one price`, at any time $t$, the no-arbitrage price of an asset paying $X_T$ must have the same value of the replicating portfolio.


## Arbitrage (Trading Strategy)
We now expand on the previous definition of arbitrage, that an `arbitrage` is a self-finance trading strategy $\Theta_t$ whose value $V_t$ satisfies:

$$V_0 = 0 \text{, and both } \mathbb{P}[V_T \geq 0] = 1 \text{ and } \mathbb{P}[V_T > 0] > 0$$


# Ito integral
Let $\mu_t$ and $\sigma_t$ satisfies integrability, adapted to $\mathcal{F}_t^W$, and be continuous on $t$. We define the Reimann integrals:

$$ \int_0^T \mu_tdt := \lim_{N\rightarrow\infty} \Sigma_{n=0}^{N-1}\mu_{t_n}\Delta t $$

And define the *Ito integral* of $\sigma$ with respect to $W$ by:

$$ \int_0^T \sigma_tdW_t := \lim_{N\rightarrow\infty} \Sigma_{n=0}^{N-1}\sigma_{t_n}\Delta W_{t_n} $$

Note: $W$ flutuates so much that the limit does not necessarily exist in pathwise sense - it does exist in $L^2$ and probability.

*Ito integrals* are martingales. $\mathbb{E}$ of any Ito integral is zero.


# Ito Process
We define an `Ito process` to be a stochastic process $X$ of the form of the sum of an initial value, a Riemann integral and an Ito integral:

$$X_t = X_0+\int_0^t\mu_sds + \int_0^t\sigma_sdW_s \\
\text{equivalently, } dX_t = \mu_tdt + \sigma_tdW_t$$

Note that $X_t$ is continuous in $t$ (b.c. $W$ is), is adapted to $\mathcal{F}_t^W$, and is a martingale iff $\mu_t=0$ for all $t>0$, with probability $1$.


# Ito's Rule
Given an Ito process $X_t$ with $dX_t=\mu_tdt+\sigma_tdW_t$, and a sufficiently smooth, real-value function $f(X_t)$:, then $f(X_t, t)$ is an Ito process with:

$$df(X_t) = \dfrac{\partial f}{\partial x}dX_t + \dfrac{1}{2}\dfrac{\partial^2f}{\partial x^2}(dX_t)^2$$

<br />

With two processes $X_t$ and $Y_t$, and $f(X_t, Y_t)$:

$$df(X_t, Y_t) = \dfrac{\partial f}{\partial x}dX_t + \dfrac{\partial f}{\partial y}dY_t + \dfrac{1}{2}\dfrac{\partial^2f}{\partial x^2}(dX_t)^2 + \dfrac{1}{2}\dfrac{\partial^2f}{\partial y^2}(dY_t)^2 + \dfrac{\partial^2f}{\partial x\partial y}(dX_t)(dY_t) $$

In a special case where $Y_t = t$, the formula becomes:

$$df(X_t, t) = \dfrac{\partial f}{\partial x}dX_t + \dfrac{\partial f}{\partial t}dt + \dfrac{1}{2}\dfrac{\partial^2f}{\partial x^2}(dX_t)^2$$

Note that the Ito's Rule applies under any probability measure, it is purely math.


# The Black-Scholes Model
***Assumptions*** Consider two basic assets $B_t$ and $S_t$ in continuous time, where:

$$ dB_t = rB_tdt \text{ , }\\
\text{ where }B_0=1 $$

And $S_t$ follows GBM dynamics,
$$ dS_t = \mu S_tdt + \sigma S_tdW_t \\
 \text{ where }S_0>0 \text{ , }\sigma>0\text{ ,and W is BM under physical measure}$$

Think of volatility $\sigma$ as $\sqrt{\text{variance of log-returns per unit time}}$

<br />

***Conclusion*** Then by `no-arbitrage` and `Ito's rule`, the time-$t$ price $C_t$ of a call option with payoff $(S_T-K)^{+}$ satisfies the `Black-Scholes PDE` for $(S, t)\in [0, \infty]\times (0, T)$

$$ \dfrac{\partial C}{\partial t} + rS\dfrac{\partial C}{\partial S} + \dfrac{1}{2}\sigma^2S^2\dfrac{\partial^2C}{\partial S^2} = rC \\
\text{ with terminal condition: } C(S, T)=(S-K)^{+}$$

We can solve the call price analytically with the `Black-Scholes formula`:

$$ C^{BS}(S_t, t) := S_tN(d_1) - Ke^{-r(T-t)}N(d_2) \\
\text{where } d_{1,\ 2} := \dfrac{log(S_t/K) + (r \pm \sigma^2/2)(T-t))}{\sigma\sqrt(T-t)} $$


Here we plotted the BS call price $C^{BS}$, the <span style="color:blue">intrinsic value $(S_t - K)^{+}$</span>  and the <span style="color:red">lower bound $(S_t - Ke^{-r(T-t)})^{+}$</span>  against the current underlying price $S_t$, with paramters $K=100$, $T-t=1$, $\sigma=0.2$ and $r=0.05$

<img src="02_option_theory/option-pricing-img1.png" alt="img.png" height=350>


# Girsanov's Theorem
***Theorem*** If $W$ is a Brownian motion under **P**, and if $\mathbb{P}$ is a probability measure on $\mathcal{F}_T^W$ that is equivalent to **P**, then there exists an adapted process $\lambda$ such that for all $t \in [0,T]$:

$$ \bar{W_t} := W_t + \int_0^t\lambda_sds \text{ is a Brownian motion under }\mathbb{P} $$

In other words, $X_t$ *plus drift* under $\mathbb{P}$ has the same distribution as $X_t$ under **P**

$$ dW_t = \lambda_tdt + d\bar{W_t} $$

Therefore given:

$$ dB_t = rB_tdt \\
dS_t = \mu S_tdt + \sigma S_tdW_t $$

No arbitrage implies that $\exists$ $\mathbb{P}$ such that $S/B$ is a $\mathbb{P}$-MG. By Girsanov, $\exists$ $\lambda$ such that $\bar{W_t}:=W_t+\int_0^t\lambda_sds$ is $\mathbb{P}$-BM. Therefore:

$$ d_s = (\mu - \lambda_t\sigma)S_tdt + \sigma S_td\bar{W_t} $$

Also because $S/B$ has not drift, $d(S_t/B_t)=d(e^{-rt}S_t)=e^{-rt}(dS_t-rS_tdt)$ has no drift term, so the drift of $dS_t$ under $\mathbb{P}$-BM must be $rS_tdt$:

$$ dS_t = rS_tdt + \sigma S_td\bar{W_t} $$

Under $\mathbb{P}$:

$$ logS_T \sim \mathcal{N}(logS_t + (r- \sigma^2/2)(T-t), \sigma^2(T-t)) $$


## Computing Call Price (Using Girsanov's Theorem)
By fundamental theorem, the call price $C_t$ satisfies MG: $C_t/B_t=\mathbb{E}_t(C_T/B_T)$. Therefore,

$$\begin{align}
C_t &= \mathbb{E}[e^{-r(T-t)}C_T] \\
&= \mathbb{E}_t[e^{-r(T-t)}(S_T-K)^{+}] \\
&= \mathbb{E}_t[e^{-r(T-t)}S_T \textbf{1}_{S_T>K}] + \mathbb{E}_t[e^{-r(T-t)}K \textbf{1}_{S_T>K}] \\
&= S_t\mathbb{E}_t[\dfrac{S_Te^{rt}}{S_te^{rT}}\textbf{1}_{S_T>K}] - Ke^{-r(T-t)}\mathbb{P}_t(S_T>K)
\end{align}$$

Since $\mathbb{P}_t(S_T>K)$ is equivalent to $\mathbb{P}_t(log(S_T) > logK)$, and under $\mathbb{P}$,  $log(S_T)\sim\mathcal{N}(logS_t+(r-\sigma^2/2)(T-t), \sigma(T-t))$ :

$$\begin{align}
\mathbb{P}_t(S_T>K) &= \mathbb{P}_t(logS_T > logK) \\
&= \mathbb{P}_t(\dfrac{logS_T - (logS_t+(r-\sigma^2/2)(T-t)}{\sigma\sqrt(T-t)} > \dfrac{logK - (logS_t + r-\sigma^2/2)(T-t)}{\sigma\sqrt(T-t)}) \\
&= N(-\dfrac{log(K/S_t) - (r-\sigma^2/2)(T-t)}{\sigma\sqrt{T-t}}) \\
&= N(d_2)
\end{align}$$

To calculate the first term, let $F_t=S_te^{r(T-t)}$:

$$\begin{align}
\mathbb{E}_t[\dfrac{S_Te^{rt}}{S_te^{rT}}\textbf{1}_{S_T>K}] &= \mathbb{E}_t[e^{log(S_T/F_t)}\textbf{1}_{log(S_T/F_t)>log(K/F_t}] \\
&= \int_{log(K/F_t)}^{\infty} e^y\frac{1}{\sqrt{2\pi \sigma^2(T-t)}} e^{[-\dfrac{(y+(\sigma^2/2)(T-t))^2}{2\sigma^2(T-t)}]} dy \\
&= \int_{log(K/F_t)}^{\infty} \frac{1}{\sqrt{2\pi \sigma^2(T-t)}} e^{[-\dfrac{(y-(\sigma^2/2)(T-t))^2}{2\sigma^2(T-t)}]} dy \\
&= \int_{\dfrac{log(K/F_t)-(\sigma^2/2)(T-t)}{\sigma\sqrt(T-t)}}^{\infty} \dfrac{1}{\sqrt{2\pi}} e^{(-z^2/2)} dz \\
&= N(d_1)
\end{align}$$

Note that as $z=\dfrac{y-(\sigma^2/2)(T-t)}{\sigma\sqrt{T-t}}$, therefore $dz=\dfrac{dy}{\sigma\sqrt{T-t}}$


# Numeraire
***Definition*** A *numeraire* is any tradeable asset whose price process is always positive.

***Theorem*** For any numeraire $N$, No arbitrage iff $\exists$ $\mathbb{P}^N$, equivalent to **P**, under which all tradeable assets divided by $N_t$ are martingales.

***Definition*** The martingale measure w.r.t. $S$ is called *share measure*, under which:

$$ \dfrac{C_t}{S_t} = \mathbb{E}_t^S\dfrac{C_T}{S_T} $$

Under $\mathbb{P}^S$, we derive similarly by Girsanov theorem that:

$$ dS_t = (r+\sigma^2)S_tdt + \sigma S_tdW_t^S $$

And so:

$$ logS_T\sim \mathcal{N}^S(logS_t + (r+\sigma^2/2)(T-t), \sigma^2T) $$

we can see that:

$$\begin{align}
\mathbb{E}^S\textbf{1}_{S_T>K} &= \mathbb{P}^S(logS_T>logK) \\
&= N(-\dfrac{logK - (logS_t + (r+\sigma^2/2)(T-t))}{\sigma^2\sqrt{T-t}}) \\
&= N(d1)
\end{align}$$


## Computing Call Price (Under Numeraire Change)
To price a vanilla call, we can then use both share measure and forward measure:

$$\begin{align}
C_T &= (S_T - K)^{+} = S_T\textbf{1}_{S_T>K} - K\textbf{1}_{S_T>K} \\
C_t &= S_t\mathbb{P}_t^S(S_T>K) - KZ_0\mathbb{P}_t^Z(S_t>K) \\
&= S_0N(d_1) - KZ_0N(d_2)
\end{align}$$

In the B.S. case, $N(d_2)$ is the probability under risk-neutral/forward measure that the option expires ITM. The $N(d_1)$ is the probability under share measure that the option expires ITM.


# Option Greeks
## Delta
Suppose an asset has a time t value $V_t(S_t, t)$, then its `Delta` at time $t$ is $\partial V_t(S_t, t)/\partial S_t$. Delta can be interpreted as:
* the slope of the asset value $V_t$, plotted as a function of S_t.
* how much the asset value movies per unit move in $S_t$
* humber of $S_t$ needed to replicate this asset.

If the asset is a call option on $S_t$ and we assumes the `Black-Scholes assumptions` on $S_t$, then:

$$\begin{align}
\text{Delta} &:= \dfrac{\partial C^{BS}}{\partial S_t} \\
&=N(d_1) + S_tN'(d_1)\dfrac{\partial d_1}{\partial S_t} - Ke^{-(T-t)}N'(d_2)\dfrac{\partial d_2}{\partial S_t} \\
&=N(d_1)
\end{align}$$

The `Delta` of a call option is `strictly between 0 and 1`. As the time-to-maturity decreases, the Delta increases faster the the option becomes more ITM. Here we plotted the BS Delta for $T-t$ equals $1$ and <span style="color:blue">$0.25$</span>  against the current underlying price $S_t$.

<img src="02_option_theory/theoretical-option-pricing-Screen Shot 2019-06-27 at 12.16.28 AM.png" alt="img2.png" height=350>


## Gamma
For a call option in a B-S model,

$$ \text{Gamma} = \dfrac{\partial^2 C^{BS}}{\partial S_t^2} = N'(d_1)\dfrac{1}{S_t\sigma\sqrt{T-t}}$$

In this case, the Gamma can be interpreted as:
* the convextity of $C^{BS}$ w.r.t. S_t
* how much the Delta moves, per unit move in $S_t$
* how much rebalancing of the replicating portfolio is needed, per unit move in $S_t$

The `Gamma` of a call option is `strictly positive`. As the time-to-maturity decreases, the Gamma increases for ATM options. Here we plotted the BS Delta for $T-t$ equals $1$ and <span style="color:blue">$0.25$</span>  against the current underlying price $S_t$.


<img src="02_option_theory/theoretical-option-pricing-Screen Shot 2019-06-27 at 12.20.30 AM.png" alt="img4.png" height=350>


## Theta
For a call in B-S model,

$$ \text{Theta} = \dfrac{\partial C^{BS}}{\partial t} $$

The `Theta` of a call option is `strictly negative`. As the time-to-maturity decreases, the Theta decreases for ATM options (faster time-decay). Here we plotted the BS Theta for $T-t$ equals $1$ and <span style="color:blue">$0.25$</span>  against the current underlying price $S_t$.

<img src="02_option_theory/theoretical-option-pricing-Screen Shot 2019-06-27 at 12.25.48 AM.png" alt="img3.png" height=350>



## Discrete Delta Hedge and Gamma Scalping
A discretely `Delta-hedged` portfolio could buy $C$ and short $\text{Delta} \cdot S$. In this case it is a `Delta neutral` and `long Gamma`/`Gamma scalping` portfolio:
* Delta of the portfolio is $0$
* Gamma of the portfolio is positive
* achieve net profit only if the `realized volatility` of $S$ is `high` enough to overcome `time decay`, otherwise portfolio loss happens. This is the opposite from a `short Gamma` position, e.g. sell $C$ and long Delta $S$

We can visualize the P&L of a long Gamma portfolio in the following graph, where the <span style="color:green">green</span> area indicate profits and the <span style="color:red">red</span> area indicate losses. The curved line is $C_{t+\Delta t}$ the straight line is $\text{Delta}_t \cdot S_{t+\Delta t}$. As $\Delta t$ increases, $C_{t+\Delta t}$ shifts downwards due to time-decay.

<img src="02_option_theory/theoretical-option-pricing-Screen Shot 2019-06-27 at 12.40.47 AM.png" alt="img5.png" height=350>

In addition, we can show that the P&L of such portfolio $dV = dC - C_S dS$ does not depend on the drift $\mu$ of the stock:

$$\begin{align}
dV &= dC - C_S dS \\
&= C_tdt + C_SdS^{\sigma_{implied}} + C_{SS}dS^2 - C_SdS^{\sigma_{realized}} \\
&= (C_t + C_{SS}\sigma_{implied}^2S^2/2)dt + C_S(\sigma_{implied} - \sigma_{realized})SdW
\end{align}$$

Continue on L5


# Numerical Methods
The `Taylor series` of a real or complex value function $f(x)$ that is differentiable at $a$ is:

$$ f(x) = f(a) + \dfrac{f'(a)}{1!}(x-a) + \dfrac{f''(a)}{2!}(x-a)^2 ...$$


# Implied Volatility
Given the time-$t$ price of a European call option on a non-dividend stock $S$, the time-$t$ Black Scholes `implied volatility` $\sigma(t)$ is the unique solution to $C_t = C^{BS}(\sigma(t))$.

Uniqueness is because $C^{BS}$ is strictly increasing in $\sigma$ and Existence is because $C^{BS}$ covers the full range of arbitrage-free prices of the European option $[S_0-Ke^{-rT}, S_0]$

If $S_t$ follows the SDE dynamic $dS_t = rS_tdt + \sigma(t)S_tdW_t $, where $\sigma(t)$ a non-random function of $t$, then we can first find the implied volatility $\bar{\sigma}_T$ given call prices with different maturity $T$, and use the equation below to find (not uniquely) the true function $\sigma(t)$:

$$\begin{align}
logS_T &= logS_0 + (r-\bar{\sigma}^2_T/2)T + \int_0^T \sigma(t)dW_t \\
&\sim \mathcal{N}(logS_0 + (r-\bar{\sigma}^2_T/2)T, \;\bar{\sigma}^2_TT) \\
&\text{where } \bar{\sigma}_T := \sqrt{\dfrac{1}{T} \int_0^T \sigma^2(t)dt}
\end{align}$$


## Volatility Smile, Skew and Surface
If $S_t$ truely follows GBM with constant volatility $\sigma$, then $\sigma_{imp}(K, T) = \sigma, \;\forall\;K, T$. However, empirically the $\sigma_{imp}$ is lower when $K \approx S_t$ (`volatility smile`), possibly because
* the market price option using a risk-neutral distribution of log-returns with fatter tails than Normal

Note that $\sigma_{imp}$ is also higher when $K < S_t$ (`volatility skew`), possibly due to:
* instantaneous volatility increases as price decreases
* possibility of severe crash fuels demand for downside protection



In addition, the $\sigma_{imp}$ has a term structure and varies for different $T$. The function $\sigma_{imp}(K, T)$ is call the implied `volatility surface`


# Tree Model
## Binomial Tree
### European Option
Given option price at the $j$-th node $C_T^j = f(S_T^j)$, we can induct backward to find $C_t^j$:

$$ C_t^j = e^{-r\tau}[p_n^jC_{t+1}^{j+1} + (1-p_n^j)C_{t+1}^{j-1}] \\
\text{where } p_n^j = \dfrac{S_t^je^{r\tau} - S_{t+1}^{j-1}\;}{S_{t+1}^{j+1} - S_{t+1}^{j-1}\;}$$


### American Option - Put
Given option price at the $j$-th node $C_T^j = (K - S_T^j)^+$, we can induct backward to find $C_t^j$:

$$ C_t^j = max[(K - S_t^j)^+,\;e^{-r\tau}[p_n^jC_{t+1}^{j+1} + (1-p_n^j)C_{t+1}^{j-1}]] \\
\text{where } p_n^j = \dfrac{S_t^je^{r\tau} - S_{t+1}^{j-1}\;}{S_{t+1}^{j+1} - S_{t+1}^{j-1}\;}$$


### American Option - Call
Given option price at the $j$-th node $C_T^j = (S_T^j - K)^+$. If $r>0$ and stock dividend $\delta=0$, then it is `never` optimal to exercise early on an American call option. Therefore $C^{American} = C^{European}$

`Argument 1` At all $t>0$, the American call is worth more than the exercise payoff $S_t - K$:
$$ \text{American Call} \geq \text{European Call} \geq S_t - KZ_t > S_t - K$$

`Argument 2` If $C^{American} > C^{European}$ then construct portfolio $V = [-C^{American}, C^{European}]$. Then V is an arbitrage as $V_0 > 0$ and $V_T \geq 0$.


## Trinomial Tree
Let $\Delta t:= T/N$ and choose $\Delta x \approx \sigma\sqrt{3\Delta t}$ to improve accruacy.


# Finite Difference Model
## Explicit Scheme
Inducting backward from $t=T$ to $0$:
$$\begin{align}
\dfrac{\partial C}{\partial t} &\approx \dfrac{C^j_{t+1} - C^j_t}{\Delta t} \\
\dfrac{\partial C}{\partial x} &\approx \dfrac{C^{j+1}_{t+1} - C^{j-1}_{t+1}\;}{2\Delta x} \\
\dfrac{\partial^2 C}{\partial x^2} &\approx \dfrac{1}{\Delta x} (\dfrac{C^{j+1}_{t+1} - C^{j}_{t+1}\;}{\Delta x} - \dfrac{C^{j}_{t+1} - C^{j-1}_{t+1}\;}{\Delta x}) = \dfrac{C^{j+1}_{t+1} -2C^{j}_{t+1} + C^{j-1}_{t+1}\;}{(\Delta x)^2}
\end{align}$$

Solving for the B-S PDE: $rC = C_t + vC_S + 0.5\sigma^2C_{SS}$ where $v = (r-\sigma^2/2)$, we get:

$$ C^j_t = \dfrac{1}{1 + r\Delta t}(q_uC^{j+1}_{t+1} + q_mC^{j}_{t+1} + q_dC^{j-1}_{t+1}) $$

Where:
$$\begin{align}
q_u &= \dfrac{1}{2}[\dfrac{\sigma^2\Delta t}{(\Delta x)^2} + \dfrac{v\Delta t}{\Delta x}] &=p_u - \dfrac{v^2(\Delta t)^2}{2(\Delta x)^2}\\
q_m &= 1 - \dfrac{\sigma^2\Delta t}{(\Delta x)^2} &=p_m + \dfrac{v^2(\Delta t)^2}{(\Delta x)^2}\\
q_d &= \dfrac{1}{2}[\dfrac{\sigma^2\Delta t}{(\Delta x)^2} - \dfrac{v\Delta t}{\Delta x}] &=p_d - \dfrac{v^2(\Delta t)^2}{2(\Delta x)^2}\\
\end{align}$$

Note that $p_u, p_m, p_d$ are trinomial tree probabilities.


## Implicit Scheme
Inducting backward from $t=T$ to $0$:

$$ (-\alpha C^{j+1}_{t} + (1+2\alpha)C^{j}_{t} + \alpha C^{j-1}_{t}) = C^j_{t+1}$$

Solving the $LHS$ requires solutions of a system of $2J-1$ equation with $2J-1$ unknowns.


## Crank-Nicolson Scheme
Inducting backward from $t=T$ to $0$:

$$ -F^j_tC^{j+1}_t + (1+G^j_t)C^j_t - H^j_tC^{j-1}_t = F^j_{t+1}C^{j+1}_{t+1} + (1-G^j_{t+1})C^j_{t+1} + H^j_{t+1}C^{j-1}_{t+1} $$

If given terminal conditions, then we know $C_{t+1}$'s and can solve for $C_t$.


# Monte Carlo Model
Given $Y$ be a discounted payoff and the time-$0$ price of the payoff $C=\mathbb{E}Y$. The `Monte Carlo estimator` $\hat{C}_M$ of $C$:

$$ \hat{C}_M = \dfrac{1}{M}\sum Y \\
\text{where } \mathbb{E}\hat{C}_M = C \text{, and } Var(\hat{C}_M) = Var(Y)/M$$

By the `strong law of large numbers`, the sample average $\hat{C}_M$ converges almost surely to the expected value $C$ as $M \rightarrow \infty$. By the `central limit theorem`:

$$ \dfrac{\hat{C}_M - C}{Var(Y)/M} \rightarrow \mathcal{N}(0, 1) \text{, as } M \rightarrow \infty $$

Often times we need to estimate $\sigma$ with sample estimator for the variance of $Y$:

$$ \hat\sigma^2_M := \dfrac{\sum (Y - \hat{C}_M)^2}{M-1} \\
\text{so then } \dfrac{\hat{C}_M - C}{\hat{\sigma}_M^2/M} \rightarrow \mathcal{N}(0, 1) \text{, as } M \rightarrow \infty $$

The `standard error` $SE = \hat{\sigma}_M/\sqrt{M}$, and a $95\%$ confident interval for $C$ is $\hat{C}_M \pm 1.96SE$


# Variance Reduction Techniques
### Antithetic Variate
Let $\tilde{Y}:=Y_{Z = -z\;}$. The `antithetic variate estimoator` $\hat{C}^{av}_M$:

$$\hat{C}^{av}_M = \dfrac{1}{M}\sum \dfrac{Y + \tilde{Y}\;}{2} \\
\text{where } Var(\hat{C}^{av}_M) = \dfrac{Var(Y) + Cov(Y, \tilde{Y})}{M}$$


### Control Variate
A `control variate` $Y^\ast$ is a random variable, correlated to $Y$ such that $C^\ast := \mathbb{E}Y^\ast$ has an explicit formula.

`Example` Let $Y$ be the discounted payoff on a call on $S_t$ where $dS_t = \sigma(t)S_tdW_t$. We can choose $Y^\ast$ to be the discounted payoff on a call on $S_t^{\ast}$ where $dS_t^{\ast} = \sigma S^{\ast}_tdW_t$, in which case $C^{\ast}$ can be calculated explicitely through B-S formula given constant $\sigma$ close to $\sigma(t)$.

The `control variate estimator` $\hat{C}^{cv, \beta}_M$ estimates $C$ by simulating $Y - \beta Y^{\ast}$.

$$ Y^{cv, \beta}_M = \beta C^{\ast} + (Y - \beta dsY^{\ast}) \\
\hat{C}^{cv, \beta}_M = \mathbb{E}Y^{cv, \beta}_M = \beta C^{\ast} + \dfrac{1}{M}\sum (Y - \beta Y^{\ast}) \\
\text{and }Var(\hat{C}^{cv}_M) = \dfrac{1}{M}[Var(Y) - 2\beta Cov(Y, Y^{\ast}) + \beta^2Var(Y^{\ast})] $$

Choose $\beta$ to minimize $Var(\hat{C}^{cv}_M)$, we get:

$$\beta^{\ast} = \dfrac{Cov(Y, Y^{\ast})}{Var(Y^{\ast})} \rightarrow \hat{\beta^{\ast}\;} =  \dfrac{\sum(Y - \bar{Y})(Y^{\ast} - \bar{Y}^{\ast})}{\sum(Y^{\ast} - \bar{Y}^{\ast})^2} \\
\text{so then } Var(\hat{C}^{cv, \beta^{\ast}\;}_M) = Var(\hat{C}_M)[1 - Corr^2(Y, Y^{\ast})]$$

Note that when using sample estimate $\hat{\beta^{\ast}\;}$, the estimated $\hat{C}^{cv, \hat{\beta}^{\ast}\;}_M$ is biased, only when $M$ is small.


### Importance Sampling
Suppose $X$ are IID draws from density $f$, and $C := \mathbb{E}h(X)$. Ordinary Monte Carlo estimator provides:

$$ \hat{C}_M = \dfrac{1}{M}\sum h(X) $$

With importance sampling, find $g$ s.t. $g(x) > 0$ iff $f(x)g(x) \neq 0$. Then re-draw $X$ from density $g$ and the `importance sampling estimator` $\hat{C}^{is}_M$ is:

$$ \hat{C}^{is}_M = \dfrac{1}{M}\sum h(X)\dfrac{f(X)}{g(X)} \\
\text{where } Var(\hat{C}^{is}_M) = \dfrac{1}{M}Var(h(X)\dfrac{f(X)}{g(X)})$$


### Conditional Monte Carlo
Given a random variable $X$:

$$C = \mathbb{E}Y = \mathbb{E}[\mathbb{E}(Y|X)] = f(X)$$

The `condintional Monte Carlo estimator`:

$$ \hat{C}^{cmc}_M = \dfrac{1}{M}\sum f(X) \\
\text{where } Var(\hat{C}^{cmc}_M) =  \dfrac{1}{M}Varf(X) < Var(\hat{C}_M) \\
\text{because } Var(Y) = Var[\mathbb{E}(Y|X)] + \mathbb{E}Var(Y|X)$$


# Fourier Transform Model
Given $f:\mathbb{R}\rightarrow\mathbb{R}$ be integrable, meaning $\int|f(x)|dx < \infty$. The `Fourier transform` of $f$ is the function $\hat{f}: \mathbb{R}\rightarrow\mathbb{C}$ defined by:

$$\hat{f}(z) = \int_{-\infty}^{\infty} \hat{f}(x)e^{izx}dx $$

`Theorem` If $\hat{f}$ is also integrable, then the `inversion formula` holds:

$$f(x) = \dfrac{1}{2\pi}\int_{-\infty}^{\infty} \hat{f}(z)e^{-izx}dz $$


### Characteristic Function
The `complex conjugate` of a complex number $z = x + yi$ is given by $\bar{z} = x - yi$. so $\text{Re}(z) = \text{Re}(\bar{z})$.

The `characteristic function` of any random variable $X$ is the function $F_X(z)$ defined by:

$$ F_X(z) := \mathbb{E}e^{izX} $$

Therefore if $X$ has density $f$, then $F_X(z) = \hat{f}(z)$. A characteristic function `uniquely` identifies a distribution. For example, $F_X(z) = e^{-z^2/2}$, if $X\sim\mathcal{N}(0,1)$

* To calculate the `moments` of $X$ using CF, take the $n$-derivatives of $F_X(z)$ w.r.t. $z$:

$$ \mathbb{E}X^n = (-i)^nF_X^{(n)}(0) $$

* To calculate the `CDF` of $X$ using CF:

$$ \mathbb{P}[X < k] = 0.5 - \dfrac{1}{\pi}\int_0^{\infty} \text{Re}[\dfrac{F_X(z)}{iz}e^{-izk}]\;dz $$

* To calculate `asset-or-nothing` call price using CF, given $e^X$ be the asset share price, define the share measure $\mathbb{P}^{\ast}$ with likelihood ratio $e^X/\mathbb{E}e^X$.

$$ F^{\ast}_X(z) = \mathbb{E}^{\ast}e^{izX} = F_X(z - i)/F_X(-i) $$

Therefore for any $k\in\mathbb{R}$, the asset-or-nothing call price:

$$\begin{align}
e^{-rT}\mathbb{E}e^X\textbf{1}_{X>k} &= e^{-rT}\mathbb{E}e^X\mathbb{P}^{\ast}(X>K)
\\
&= e^{-rT}[\dfrac{F_X(-i)}{2} + \dfrac{1}{\pi}\int_0^{\infty} \text{Re}[\dfrac{F_X(z - i)}{iz}e^{-izk}]\;dz]
\end{align}$$

* To calculate a vanilla `European` call price on $e^X$ struck at $K$ with $k := log\;K$:

$$ C_0 = e^{-rT}[\mathbb{E}e^X\textbf{1}_{X>k} - K\mathbb{P}[X > k]] $$


### Heston Model
Provided that:

$$\begin{align}
dS_t &= rS_tdt + \sqrt{V_t}S_tdW_t^S \text{ , and let} X = logS_t\\
 \text{so that } dX &= (r - 0.5V_t)dt + \sqrt{V_t}dW_t^S \\
dV_t &= \kappa(\theta - V_t)dt + \eta\sqrt{V_t}dW_t^V
\end{align}$$

Where $W^S$ and $W^V$ are $\mathbb{P}$ BM with correlation $\rho$, $\kappa$ is the rate of mean-reversion, $\theta$ is the long-term mean, and $\eta$ is the volatility of volatility.

We want to find the CF of $X$ in order to price options on $S_T$. The time-$t$ conditional `Heston CF` provides an answer:

$$ F_X(z) = e^{A + izX_t + BV_t} $$

<br />


<br />

# <span id="03">Stochastic Calculus</span> <sup>[&#8634;](#nav)</sup>
# Discrete Time Martingales
## Conditional expectation
***Definition*** A **Borel** set is any set in a topological space that can be formed from open sets through the operations of:
* complement
* countable union
* countable intersection

***Definition*** Let $Y$ be a random vector and $X$ be a integrable random variable with $\mathbb{E}|X|<\infty$. The **conditional expectation** of $X$ given $Y$ is the unique measureable function $f(Y)$ such that for every Borel set $\mathcal{B}$:

$$\mathbb{E}X \textbf{1}_{Y \in \mathcal{B}} = \mathbb{E}f(Y) \textbf{1}_{Y \in \mathcal{B}}$$

We denote $f(Y)$ as $\mathbb{E}(X|Y)$

***Example 1*** Suppose random variable $X$ and $Y$ are discrete.

$$\begin{align}
\mathbb{E}(X|Y) &= \sum_x x\;\dfrac{\mathbb{P}(X = x, Y = y)}{\sum_{x'} \mathbb{P}(X = x', Y = y)} \\
&= \sum_x x\;\mathbb{P}(X = x|Y = y) \\
\end{align}$$

***Example 2*** Suppose random variable $X$ and $Y$ are continuous, with joint probability density function $f_{X, Y}(x. y)$ and marginal density $f_X(x)$ and $f_Y(y)$.

$$\begin{align}
\mathbb{E}(X|Y) &= \int x\;\dfrac{f_{X, Y}(x. y)}{f_Y(y)}dx \\
&= \int x\;f_{X|Y}(x)dx \\
\end{align}$$

Here are some basic properties of conditional expectation:
* Linearity: $\mathbb{E}[aX + bY|\mathcal{F}] = a\mathbb{E}[X|\mathcal{F}] +  b\mathbb{E}[Y|\mathcal{F}]$
* Constant: if $X = a$, then $\mathbb{E}[X|\mathcal{F}] = a$
* Independence: if $X$ is independent of $\mathcal{F}$, then $\mathbb{E}[X|\mathcal{F}] = \mathbb{E}X$
* Tower Property: if $\mathcal{G} \subset \mathcal{F}$ then $\mathbb{E}[ \mathbb{E}[X | \mathcal{F}]|\mathcal{G}] = \mathbb{E}[X | \mathcal{G}]$
* Factorization Property: if Z is $\mathcal{F}$-measurable then $\mathbb{E}[ZX|\mathcal{F}] = Z\mathbb{E}[X|\mathcal{F}]$
* Monotonicity: if $X \leq Y$, then $\mathbb{E}[X|\mathcal{F}] \leq \mathbb{E}[Y|\mathcal{F}]$ a.s.


## $L^2$ Theory
***Definition*** A $\boldsymbol{\sigma}$**-algebra** is a collection $\Sigma$ of subsets of a Borel set $\mathcal{B}$, that is closed under:
* complement, e.g. if $A \in \Sigma$, then $\mathcal{B}\backslash A \in \Sigma$
* countable unions, e.g. if $A_n \in \Sigma$, then $\cup A_n \in \Sigma$

***Definition*** **$L^2(\Omega, \mathcal{F}, \mathbb{P})$** is the set of all $\mathcal{F}$-measurable square-integrable random variable $X$, with finite 2nd moment $\mathbb{E}X^2$.

***Definition*** A real **Hilbert space** is a real vector space $\mathcal{H}$ with an inner product $<,>$, such that $\mathcal{H}$ is a complete metric space w.r.t. to the metric $d$, where:

$$d(x, y) = <x-y, x-y>$$

Hilbert space examples: $\mathbb{R}^n$, with inner product $<\textbf{x}, \textbf{y}> = \sum x_iy_i$. Or, $L^2(\Omega, \mathcal{F}, \mathbb{P})$, with inner product $<\textbf{X}_1, \textbf{X}_2> = \mathbb{E}[X_1X_2]$. The reason we are interested at $L^2$ rather than $L^p$ for other $p$ is that the innner product $\mathbb{E}[X_1X_2]$ give rise of orthogonality.

***Proposition*** If $X \in L^2(\Omega, \mathcal{F}, \mathbb{P})$, then for any $\sigma$-algebra $\mathcal{G} \in \mathcal{F}$, the conditional expectation $\mathbb{E}[X|\mathcal{G}]$ is the ***orthogonal projection*** of X onto $L^2(\Omega, \mathcal{G}, \mathbb{P})$, such that:
$$\mathbb{E}[X|\mathcal{G}]=X \text{ if } X\in L^2(\Omega, \mathcal{G}, \mathbb{P})$$
$$\mathbb{E}[X|\mathcal{G}]=0 \text{ if } X\notin L^2(\Omega, \mathcal{G}, \mathbb{P})$$

Also, $\mathbb{E}[X|\mathcal{G}]$ can be interpreted as a $\mathcal{G}$-measurable random variable that minimizes the mean square error $\mathbb{E}[(X - \mathbb{E}[X|\mathcal{G}])^2]$.


## Martingales
***Definition*** A **filtration** is an increasing sequence of $\sigma$-algebra $\mathcal{F}_n \subset \mathcal{F}$, where $\mathcal{F}$ is the $\sigma$-algebra of all events.

***Definition*** A **martingale** is a sequence of $\mathcal{F}$ measurable integrable random variable $X_{n}$ such that:

$$\mathbb{E}[X_{n+1}|\mathcal{F}_{n}] = X_{n}$$

The tower property implies that $\mathbb{E}X_n = X_0$.

***Example 1*** Given I.I.D. random variable $X_n \subset L^2$ with $\mathbb{E}X_n = 0$ and variance $\sigma^2$.
* Sequence $S_n = \sum_{i=1}^n X_i$, and
* Sequence$T_n = (\sum_{i=1}^n X_i)^2 - n\sigma^2$

are both martingales.

***Example 2*** Let $X$ be any $L^1$ random variable and $\mathcal{F}_n$ be any filtration. Then the sequence $X_n := \mathbb{E}[X|\mathcal{F}_n]$ is a **closed martingales**.

Note that the `St. Petersburg martingale` $X_n$ is not closed, where $X_0 \in \mathbb{R}$ and $P(X_{n}=2X_{n-1}) = 1/2$ and $P(X_{n}=0) = 1/2$. This is because $X \notin L^{1}$.

***Example 3*** Given I.I.D. random variable $X_n$ with moment generating function $M_{X} = \mathbb{E}e^{\theta X}$. Then the **exponential martingales** $Z_{n}$ is a positive martingale with definition:

$$ Z_{n} = \dfrac{e^{\theta \sum_n X_{i}}}{[M_{X}]^{n}} $$


## Doob's Indentity
***Definition*** A sequence $Z_n$ of random variables is **predictable** with respect to filtration $\mathcal{F}_n$ if $Z_n$ is measurable with respect to $\mathcal{F}_{n-1}$

***Definition*** A sequence $Z_n$ of random variables is **adapted** to filtration $\mathcal{F}_n$ if $Z_n$ is measurable with respect to $\mathcal{F}_{n}$

***Proposition*** If $X_n$ is a martingale with $X_0 = 0$ and $Z_n$ is a predictable sequence of bounded random variables, then the **martingale transform** $\{Z \cdot X\}_n$ is a martingale:

$$ \{Z \cdot X\}_n = \sum_{i=1}^n Z_i(X_i - X_{i-1}) $$

***Definition*** A **stopping time** with respect to filtration $\mathcal{F}$ is a random variable $T \in \mathbb{N} \cup \{\infty\}$ such that $\{T = n\} \in \mathcal{F}_{n} \;\forall\; n \geq 0$

***Lemma*** Let $T$ be a stopping time, then the sequence $Z_n := \textbf{1}_{T \geq n}$ is predictable.


***Theorem*** Let $X_{n}$ be a martingale and $T$ be a stopping time. For all $m \in \mathbb{N}$, the **Doob's Identity** states that $\mathbb{E}X_{T\wedge m} = \mathbb{E}X_{0}$. Note that if $|X_{T\wedge m}|$ is bounded for all $m$, DCT shows that $\mathbb{E}X_{T} = \mathbb{E}X_{0}$.

Proof. $X_{T\wedge n}$ is a martingale:

$$\begin{align}
X_{T\wedge n} &= \sum_{i=1}^n (X_i - X_{i-1})\textbf{1}_{T \geq n} \\
&= \sum_{i=1}^n (X_i - X_{i-1})Z_i
\end{align}$$

***Theorem*** Let $f_n$ be a sequence functions on measure space $(\mathcal{S}, \Sigma, \mu)$ that converge point-wise to a function f. For $\lim_{n \rightarrow \infty} \int_{\mathcal{S}} f_{n}d\mu = \int_{\mathcal{S}} f d\mu$,

* The **Dominated Convergence Theroem** (DCT) requires $f_{n}$ to be dominated by an integrable function $g$: $|f_{n}(x)| \leq g(x)$

* The **Monotone Convergence Theroem** (MCT) requires $f_{n}$ to be monotone (increasing or decreasing): $f_{1} \leq f_{2} \leq f_{3} ...$ or $f_{1} \geq f_{2} \geq f_{3} ...$

***Example 1*** Let $S_{n} = \sum X_{i}$ be a simple random walk with $X_{i} = \pm 1$. Let stopping time $T := min[n: S_{n} = +A \;or -B]$, where $A, B>0$.

We know that $S_{n}$ is a martingale and $S_{T\wedge n} < max(A, B)$. Apply Doobs's Identity and DCT we have:

$$\mathbb{E}S_{T} = 0$$


We know that $S_{n}^2 - n$ is a martingale. Apply Doobs's Identity we have $\mathbb{E}S_{T\wedge n}^2 = \mathbb{E}(T\wedge n)$. Since $S_{T\wedge n}^2$ is bounded by $max(A^2, B^2)$ and $T\wedge n$ is monotone, apply DCT on the RHS and MCT on LHS we get:

$$\mathbb{E}S^2_{T} = \mathbb{E}T$$

Combine both results we can get some interesting result for the **Gambler's Ruin** problem:

$$\mathbb{P}[S_{T} = A] = B/(A + B) \\
\mathbb{P}[S_{T} = B] = A/(A + B) \\
\mathbb{E}T = AB$$

***Example 2*** Let $S_{n}$ be a simple random walk. Let stopping time $T := min\{n: S_{n} = +A\}$, where $A>0$. Note that now DCT fails as $S_{T\wedge n}$ is not bounded. Hence $\mathbb{E}S_{T} \neq 0$.

In fact, $\mathbb{E}S_{T} = 1$ because $S_{T} \equiv 1$:

$$ \mathbb{P}[T < \infty] = \lim_{B \rightarrow \infty} B/(A + B) = 1$$


## Doob's Maximal Inequality
***Definition*** An adapted sequence of random variable $X_n$ is a:
* sub-martingale if $\mathbb{E}[X_n | \mathcal{F}_{n-1}] \geq X_{n-1}$
* super-martingale if $\mathbb{E}[X_n | \mathcal{F}_{n-1}] \leq X_{n-1}$

***Proposition*** If $\varphi :\mathbb{R} \rightarrow \mathbb{R}$ is a convex function and $X_n$ is a martingale, then:
* The **Jensen's Inequality** holds: $\varphi(\mathbb{E}X) \leq \mathbb{E}\varphi(X)$
* the sequence $\varphi(X_n)$ is a sub-martingale.

***Proposition*** If $X_n$ is a martingale with $X_0 = 0$ and $Z_n$ is a predictable sequence of boundedm **non-negative** random variables, then the martingale transform $\{Z \cdot X\}_n$ is a **sub-martingale**:

$$ \{Z \cdot X\}_n = \sum_{i=1}^n Z_i(X_i - X_{i-1}) $$

***Proposition*** If $X_n$ is a martingale with $X_0 = 0$ and $Z_n$ is a predictable sequence of random variables such that $Z_n \in [0, 1]$, then $\mathbb{E}\{Z \cdot X\}_n \leq \mathbb{E}X_n$

***Corollary*** If $X_n$ is a non-negative sub-martingale with initial term $X_0 = 0$, then **Doob's Maximal Inequality** claims that for any $\alpha \in \mathbb{R}$:

$$ \mathbb{P}[max_{k \leq n} X_k \geq \alpha] \leq \mathbb{E}X_n/\alpha $$

and that:

$$ \mathbb{P}[max_{k \leq n} |X_k| \geq \alpha] \leq \mathbb{E}X_n^2/\alpha^2 $$

Note that this is a big improvement on the **Chebyshev Inequality**, which claims that given $L^2$-bounded random variable $X$ and for any $k\in\mathbb{R}^+$:

$$ \mathbb{P}[|X - \mathbb{E}X| \geq k\sqrt{VarX}] \leq 1/k^2$$


## Martingale Convergence Theorem
***Definition*** a sequence $x_i$ of real numbers is called a **Cauchy sequence**  if for every positive real number $\epsilon$, there is a positive integer $N$ such that for all natural numbers $m, n > N$ such that $|x_m - x_n| \leq \epsilon$

***Definition*** $L^2$ martingales have **orthogonal increments**. Given $X_n$ a $L^2$ martingale with increments $\xi_n := X_n - X_{n-1}$ and $X_0 = 0$, then:
* $\mathbb{E}\xi_n\xi_{n+m} = 0$, $\forall \;n < m$, and
* $\mathbb{E}X^2_n = \sum_{i=1}^n\mathbb{E}\xi^2_i$

***Theorem*** Suppose $X_n$ is $L^1$-bounded martingale, then there exists a $L^1$-bounded random variable $X_{\infty}$ such that:

$$ \lim_{n \rightarrow \infty} X_n = X_{\infty} \;\text{a.s.}$$

***Theorem*** Suppose $X_n$ is $L^2$-bounded martingale, then there exists a $L^2$-bounded random variable $X_{\infty}$ such that:

(1) $\lim_{n \rightarrow \infty} X_n = X_{\infty} \;\text{a.s.} $
(2) $\lim_{n \rightarrow \infty} \mathbb{E}|X_n - X_{\infty}|^2 = 0, and\; \lim_{n \rightarrow \infty} \mathbb{E}X_n^2 = \mathbb{E}X_{\infty}^2$


## Change Of Measure
***Proposition*** Given $P$ a probability measure and $Z$ is a non-negative random variable satisfying $\mathbb{E}_{P}Z = 1$, then there exist a probability measure $Q$ such that for any bounded or non-negative random variable $Y$ that $\mathbb{E}_QY = \mathbb{E}_PYZ$. Z is called the **likelihood ratio** of probability measure $Q$ w.r.t. $P$, written as $Z = dQ/dP$ and that:

$$\mathbb{E}_QY = \mathbb{E}_P\dfrac{dQ}{dP}Y$$

***Proposition*** If the outcome space $\Omega$ is finite, then for each outcome $\omega \in \Omega$, $Q(\omega) = P(\omega)Z(\omega)$

***Example 1*** In a $N$-period market with finite set of outcomes and tradable assets. Let $P, Q$ denote the risk-neutural measure for USD and EUR investors. Let $S_t^i, \tilde{S}_t^i$ denote the USD and EUR price of the risk-less (w.r.t. its own measure) asset $B^i$ at time t. Then $dP/dQ = S^1_0/S^1_N$

Proof. By fundamental theorem, $\tilde{S}_t^i = \mathbb{E}_Q\tilde{S}_N^i$, and $\tilde{S}_t^i=S_t^i/S_t^1$, so:

$$S_t^i = \mathbb{E}_Q[S_N^i\times S^1_0/S^1_N] = \mathbb{E}_PS_N^i$$

***Theorem*** Let $P$ and $Q$ be two probability measure on the same measurable space, and let $\mathcal{F}_n$ be a filtration such that for all n $Q$ is absolutely continuous w.r.t. $P$ on $mathcal{F}_n$. Then the sequence of likelihood ratio $L_n$ is a martingale:

$$ L_n := \{\dfrac{dQ}{dP}\}_{\mathcal{F_n}} $$


# Brownian Motion
## Standard Bronwian Motion
***Definition*** A standard **Brownian motion** (SBM) is a continuous-time random process $B_t$ such that $B_0 = 0$ and:
(a) $B_t$ has stationary increments.
(b) $B_t$ has independent increments.
(c) The sample path $t \rightarrow B_t$ are continuous.

Note that (a), (b), and (c) imply that for some constant $\sigma^2>0$ the distribution of $B_{t+s}-B_s$ is $\mathcal{N}(0, \sigma^2t)$

***Definition*** Given a SBM $B_t$, $W_t = \mu t + \sigma B_t$ is a Brownian motion with drift $\mu$ and variance $\sigma^2$.

***Proposition*** Given a SBM $B_t$, its reflection $-B_t$ is also a SBM.

***Proposition*** Given a SBM $B_t$, then for any $\alpha \in\mathbb{R}^+$, $\tilde{B} := B_{\alpha t}/\sqrt{\alpha}$ is a SBM


## Quadratic Variation
***Definition*** The **nth level quadratic variation** of a function $f: [0,t] \rightarrow \mathbb{R}$ is the sum of squares of the increments across intervals of length $2^{-n}$:

$$ QV(f; n; [0,t]) = \sum_{k=1}^{2^nt} [f(\dfrac{k}{2^n})] - f(\dfrac{k-1}{2^n})]^2 $$

***Theorem*** Given a SBM $W_t$ with drift $\mu$ and variance $\sigma^2 > 0$, then for all $t>0$ with probability $1$:

$$ \lim_{n\rightarrow\infty} QV(W; n; [0, t]) = \sigma^2t$$


## Strong Markov Property
***Definition*** Given a SBM $B_t$, a **stoping time** is a non-negative random variable $T$ such that for every fixed $t \geq 0$, the event $\{T \leq t\}$ depends only on the path $\{B_s\}_{s\leq t}$

***Theorem*** If $W_t$ is a Brownian motion and $T$ is a stopping time then the **strong Markov property** holds:
(a) the process $\{B_{t+T} - B_T\}_{t\geq 0}$ is a Brownian motion, and
(b) the process $\{B_{t+T} - B_T\}_{t\geq 0}$ is independent of the path $\{B_s\}_{s\leq T}$

***Theorem*** Run Brownian motion $W_t$, at the first time $\tau$ that $W_{\tau} = a > 0$, reflect the path in the line $y=a$, by the **reflection principle** the new process $W^{\ast}_t$ is another Brownian motion:

* for $t \leq \tau$, $W^{\ast}_t = W_t$
* for $t > \tau$, $W^{\ast}_t = 2a - W_t$

***Corollary*** $P[\tau \leq s] = 2P[W_s > a]$

***Corollary*** $M_t := max_{s \leq t} W_s$ has the same distribution as $|W_s|$

***Corollary*** $-M_t^- := -min_{s \leq t} W_s$ has the same distribution as $M_t$. Hence $P[M_t>a]=P[-M_t^-<-a]=2P[W_t>a]>0$. Consequently, for every $t>0$ with probability 1 $M_t>0$ adn $M_t^-<0$. Therefore for every $\epsilon>0$, the Brownian path crosses the t-axis infinitely many times by time $\epsilon$


## Martingales In Continuous Times
***Definition*** A **filtration** is a nested family of $\sigma$-algebra indexed by time $t$.

***Definition*** The **natural filtration** for a Brownian motion $W_t$ is the filtration with $\mathcal{F}_t$-the collection of all events determined by Brownian path up to time $t$.

***Definition*** A continuous-time stohastic process X_t is a martingale relative to a filtration $\mathcal{F_t}_{t\geq 0}$ if:
(a) each random variable $X_t$ is measurable w.r.t. $\mathcal{F_t}$ and
(b) for any $s, t\geq 0$, $\mathbb{E}(X_{t+s}|\mathcal{F}_t)=X_t$

***Proposition*** Given a SBM $B_t$ then each of these is a martingale relative to the natural filtration:
(a) $B_t$
(b) $B_t^2 - t$
(c) $e^{\theta B_t - \theta^2t/2}$

***Theorem*** Define $P_{\theta}$ to be the probability measure with likehood ratio $Z_t^{\theta} = dP_{\theta}/dP_0= e^{\theta B_t - \theta^2t/2}$. The **Cameron-Martin** theorem states that the SBM $B_t$ under $P_0$ is a Brownian motion with drift $\theta$ and variance $\sigma^2=1$ under $P_{\theta}$.

***Corollary*** For any real value $\theta, \eta$ and $t <\infty$

$$\dfrac{dP_{\theta}}{dP_{\eta}} = \dfrac{e^{\theta B_t - \theta^2t/2}}{e^{\eta B_t - \eta^2t/2}}$$

***Corollary*** For any stopping time $\tau$ and $T <\infty$,

$$ P_{\theta}[\tau \leq T] = \mathbb{E}_{\eta}\textbf{1}\{\tau \leq T\}\dfrac{e^{\theta B_t - \theta^2t/2}}{e^{\eta B_t - \eta^2t/2}}$$


# Ito Calculus
## Ito Integral
***Definition*** If $X_t$ is an uniformally bounded process with continuous paths $t \rightarrow X_t$ adapted to $\mathcal{F_t}$ then we can define an **Ito Integral** $I_t(X)$, where $X^{(n)}$ is $X$ truncted at $\pm n$ :

$$I_t(X)= \int_0^t X_sdW_s = \lim_{n\rightarrow\infty} I_t(X^{(n)})$$

***Property*** The Ito Integral satisfy the following properties:
(1) Linearity: 􏰃$\int (aX_s +bY_s)dW_s = a\int X_sdW_s + b\int Y_sdW_s$.
(2) Continuity: the paths $t \rightarrow \int_0^t X_sdW_s$ are continuous.
(3) Mean Zero: $\mathbb{E} \int_0^t X_sdW_s = 0$
(4) Variance， a.k.a. **Ito Isometry**:

$$ \mathbb{E}(\int_0^t X_sdW_s)^2 = \mathbb{E}\int_0^t X_s^2ds = \int_0^t \mathbb{E}X_s^2ds$$

***Defintion*** Define the **quadratic variation** of the Ito Itegral:

$$ [I_t(X), I_t(X)] = \int_0^t X^2_sds$$

***Proposition***
(a) The process $I_t(X)$ is a martingale
(b) The process $I_t(X)^2 - [I_t(X), I_t(X)]$ is a martingale

***Example*** $\int_0^T W_sdW_s = (W_T^2 - T)/2$

***Example*** For any stopping time $\tau$ and any $t < \infty$:

$$ \mathbb{E} \int_0^{t\wedge\tau} X_sdW_s = 0 \text{ provided that } \int_0^t \mathbb{E}X_s^2ds < \infty$$

***Theorem*** Let $W_t$ be a SBM and let $\mathcal{F}_t$ be the $\sigma$−algebra of all events determined by the path $\{W_s\}_{s\leq t}$. If $Y_t$ is any random variable with mean 0 and finite variance that is measurable with respect to $\mathcal{F}_t$ , for some $t > 0$, then the **Ito representation theorem** claims that $\exists$ adapted process $A_s$ such that:

$$ Y_t = \int_0^t A_sdW_s \\
\text{where} \;\; \mathbb{E}Y^2 = \int_0^t \mathbb{E}A_s^2ds $$

This theorem is of importance in finance because it implies that in the Black-Scholes setting, every contingent claim can be hedged.


## Ito Formula
***Theorem*** Let $W_t$ be a SBM, and let $f: \mathbb{R} \rightarrow \mathbb{R}$ be a twice-continuously differentiable function such that $f, f', f''$ are all bounded (or at most have exponential growth). Then for any $t > 0$:

$$f(W_t) = f(W_0) + \int_0^t f'(W_s)dW_s + \dfrac{1}{2} \int_0^t f''(W_s)ds $$

***Theorem*** Let $W_t$ be a SBM, and let $U: [0, \infty) \times \mathbb{R} \rightarrow \mathbb{R}$ be a twice-continuously differentiable function whose partial derivatives are all bounded. Then for any $t > 0$:

$$ dU = (U_t + \dfrac{1}{2}U_{WW})dt + U_WdW$$


***Proposition*** Assume $f(t)$ is nonrandom and continuously differentiable. Then:

$$ \int_t^{t+h} f(s) dW_s \sim \mathcal{N}(0, \int_t^{t+h} f(s)^2 ds) $$


## Ito Process
***Definition*** An **Ito process** is a stochastic process $X_t$ that satisfies a stochastic differential equation of the form:

$$ dX_t = Y_t dW_t + Z_t dt $$

Equivalently, $X_t$ satisfies the stochastic integral equation:

$$ X_t = X_0 + \int_0^t Y_sdW_s + \int_0^t Z_sds $$

***Definition*** For any adapted process $U_t$ define:

$$ \int_0^t U_sdX_s = \int_0^t U_sY_sdW_s + \int_0^t U_sZ_sds $$

***Theorem*** Let $X_t$ be an Ito process, and let $U$ be a twice-continuously differentiable function whose partial derivatives are all bounded. Then:

$$ dU = U_tdt + U_XdX_t + \dfrac{1}{2}U_{XX}d[X_t, X_T] $$


### The Ornstein-Uhlenbeck Process
***Definition*** The Ornstein-Uhlenbeck SDE: $dX_t = −\alpha X_t dt + dW_t$
(a) This SDE describes a process Xt that has a proportional tendency to return to an “equilibrium” position 0.
(b) In finance, the OU process is often called the `Vasicek` model.
(c) Solving the SDE: $Xt =e^{−\alpha t}X_0 + e^{-\alpha t} \int_0^t e^{\alpha s}dW_s$
(d) The Ornstein-Uhlenbeck process is Gaussian.


### The Exponential Martingale
***Definition*** The Exponential Martingale SDE: $dX_t = −\theta X_t dW_t$
(a) Solving the SDE: $X_t = Ce^{ − \theta^2t/2 + \theta W_t}$


### The Diffusion Process
***Definition*** The Diffusion SDE: $dX_t = \mu(X_t)dt+ \sigma (X_t)dW_t$

***Definition*** The **Harmonic Function** is a function $f(x)$ that satisfies the ODE:

$$\mu (x)f'(x) + \dfrac{1}{2}\sigma^2(x)f''(x) = 0$$  

***Example*** Let $X_t$ be a solution of the diffusion SDE with initial value $X_0 = x_0$, and for any real numbers $A \leq x_0 \leq B$ let $\tau := min\{t: X_t \notin (A, B)\}$. Find $P(X_{\tau} = B)$

We first apply the Ito Formula to $df(X_t)$ and observe that a harmonic function $f$ will force the $dt$ term to vanish. Therefore $f(X_t)$ is a martingale and that $\mathbb{E}f(X_{\tau}) = f(x_0):$

$$ f(x_0) = P(X_{\tau} = B)f(B) + (1- P(X_{\tau} = B))f(A) \\
\rightarrow P(X_{\tau} = B) = \dfrac{f(x_0) - f(A)}{f(B) - f(A)}$$

We can solve for $f(x)$:

$$ f(x) = \int_A^x C' e^{-\int_A^z \dfrac{2\mu(y)}{\sigma^2(y)}dy}dz + C''$$


### The Diffusion Process - Bassel Process
***Definition*** The Diffusion SDE: $dX_t = a/X_tdt+ dW_t$

***Example*** Similar problem as above:

$$P(X_{\tau} = B) = \dfrac{f(x_0) - f(A)}{f(B) - f(A)} \;\;\text{where}\\
f(x) = Cx^{-2a+1} + C'$$

Note that if $x_0 > 0$ and $a \geq 1/2$ then $X_t$ will never reach $0$.


## Ito Formula - Multi-Variable
***Theorem*** Let $\textbf{W}_t =(W_t^1,W_t^2,...,W_t^K)$ be a K−dimensional SBM, and let $u: \mathbb{R}^K \rightarrow \mathbb{R}$ be a $C^2$ function with bounded first and second partial derivatives. Then the **Ito Formula** states:

$$ du(\textbf{W}_t) = \nabla u(\textbf{W}_t)d\textbf{W}_t + \dfrac{1}{2} \triangle u(\textbf{W}_t)dt $$

Where:

$$\nabla u(\textbf{W}_t) = \sum_{i=1}^K \dfrac{\partial u}{\partial x_i}(\textbf{W}_t) \\
\triangle u(\textbf{W}_t) = \sum_{i=1}^K \dfrac{\partial^2 u}{\partial x_i^2}(\textbf{W}_t) $$

***Corollary*** If $\tau$ is a stopping time for the SBM $\textbf{W}_t$ then **Dynkin’s Formula** shows that for any fixed time $t$:

$$\mathbb{E} u(\textbf{W}_{t\wedge\tau}) = u(\textbf{0}) + \dfrac{1}{2} \mathbb{E} \int_0^{t\wedge\tau} \triangle u(\textbf{W}_s)ds $$

And that $u(\textbf{W_t})  \dfrac{1}{2} \int_0^{t} \triangle u(\textbf{W}_s)ds$ is a martingale

***Definition*** A $C^2$ function $u: \mathbb{R}^K \rightarrow \mathbb{R}$ is said to be a **Harmonic Function** in a region $\mathcal{U}$ if $\triangle u(x)=0, \; \forall x \in \mathcal{U}$

(a) 2D Harmonic Function Exmaple: $u(x,y)=log(x^2 +y^2)=2logr$
(b) 3D Harmonic Function Example: $u(x,y,z)=1/\sqrt{x^2 +y^2 +z^2} =1/r$

***Corollary*** Let $u$ be harmonic in the an open region $\mathcal{U}$ with compact support, and assume that $u$ and its partials extend continuously to the boundary $\partial\mathcal{U}$. Define $\tau$ to be the first exit time of Brownian motion from $\mathcal{U}$, then:

(a) the process $u(W_t\wedge\tau)$ is a martingale, and
(b) for every $x \in \mathcal{U}$, $\;\mathbb{E}^xu(W_{\tau}) = u(x)$

***Example*** If a **2D** SBM starts at a point on the circle $C_1$ of radius 1, find out the probability $p$ that it hits concentric circles $C_2$ before $C_{1/2}$.

Let $u(x, y) = log r$ be harmonic. Then $u(W_t\wedge\tau)$ is a martingale and that $\mathbb{E} u(W_t\wedge\tau) = u(W_0) = log(1) = 0$.

$$ \mathbb{E} u(W_t\wedge\tau) = (p)log2 + (1-p)log(1/2) = 0 \\
\rightarrow p = 1/2 $$

***Example*** If a **3D** SBM starts at a point on the sphere $C_1$ of radius 1, find out the probability $p$ that it hits concentric sphere $C_2$ before $C_{1/2}$.

Let $u(x, y) = 1/r$ be harmonic. Then $u(W_t\wedge\tau)$ is a martingale and that $\mathbb{E} u(W_t\wedge\tau) = u(W_0) = 1/1 = 1$.

$$ \mathbb{E} u(W_t\wedge\tau) = (p)1/2 + (1-p)1/(1/2) = 1 \\
\rightarrow p = 2/3 $$


## Ito Process - Multi-Variable
***Definition*** An **Ito process** is a continuous-time stochastic process $X_t$ of the form:

$$X_t = X_0 + \int_0^t M_sds + \int_0^t \textbf{N}_s d\textbf{W}_s $$

Where the quadratic variation $d[X_t, X_t] = \textbf{N}_t \cdot \textbf{N}_t dt$

Let $\textbf{X}_t = (X^1_t,X^2_t,...,X^m_T)$ be a vector of Ito processes. For any $C^2$ function $u:\mathbb{R}^m \rightarrow \mathbb{R}$ with bounded first and second partial derivatives, then:

$$du(\textbf{X}_t) = \sum_{i=1}^m u_{X_i}(\textbf{X}_t)dXi + \dfrac{1}{2} \sum_{i=1}^m \sum_{j=1}^m u_{X^iX^j}(\textbf{X}_t)d[X^i_t, X^j_t] $$

***Theorem*** Let $\textbf{W}_t$ be a K −dimensional SBM, and let $\textbf{U}_t$ be an adapted, K−dimensional process satisfying $|\textbf{U}_t|=1, \;\;\forall t \geq 0$. Then the **Knight's Theorem** states that the 1-dimensional Ito process $X_t$ is a SBM:

$$ X_t := \int_0^t \textbf{U}_s d\textbf{W}_s $$

***Proposition*** Let $\textbf{W}_t$ be a K −dimensional SBM. Define $R_t := |\textbf{W}_t|$ be the **radial part** of $\textbf{W}_t$. Then $R_t$ is a **Bessel process** with parameter $(K-1)$:

$$ dR_t = (K-1)/2R_t \; dt + d\tilde{W}_t \\
\text{where}\;\; \tilde{W}_t := \int_0^t \dfrac{\textbf{W}_s}{|\textbf{W}_s|}d\textbf{W}_s \;\;\text{is a 1-D SBM}$$


# Barrier Option
## Pricing
***Definition*** A **barrier option** at time $T$ pays:
(a) $\$1$ if $max_{0 \leq t \leq T}\;S_t \geq AS_0$,
(b) $\$0$ otherwise.

Assume that $S_t$ follows GBM:
$$ dS_t = rS_tdt + \sigma S_tdW_t \\
\rightarrow S_t = S_0e^{(r-\sigma^2/2)t + \sigma W_t} $$

The no-arbitrage price $V_t$ of the barrier option at $t=0$ is the expected payoff:

$$\begin{align}
V_0 &= \mathbb{E}\textbf{1}_{max_{0 \leq t \leq T}\;S_t \geq AS_0}\\
&= e^{-rT}\mathbb{P}\{max_{0 \leq t \leq T}\;S_t \geq AS_0\} \\
&= e^{-rT}\mathbb{P}\{max_{0 \leq t \leq T}\;W_t + (r/\sigma -\sigma/2)t \geq (logA)/\sigma\} \;\;\text{[GBM]}\\
&= e^{-rT}\mathbb{P}\{max_{0 \leq t \leq T}\;W_t + \mu t \geq a\} \\
&= e^{-rT}\mathbb{P}_{\mu}\{max_{0 \leq t \leq T}\;W_t \geq a\} \;\;\text{[Cameron-Martin Theorem]}\\
&= e^{-rT}\mathbb{E} \;Z^{\mu}_T \;\textbf{1}_{\{max_{0 \leq t \leq T}\;W_t \geq a\}}\\
&= e^{-rT}\mathbb{E} \;e^{-\mu^2T/2 + \mu W_T} \;\textbf{1}_{\{max_{0 \leq t \leq T}\;W_t \geq a\}}\\
&= e^{-rT}e^{-\mu^2T/2} \mathbb{E} \;e^{\mu W_T} \;\textbf{1}_{\{max_{0 \leq t \leq T}\;W_t \geq a\}}\\
&= e^{-rT}e^{-\mu^2T/2} \dfrac{1}{2}[\Phi(\mu\sqrt{T}-a/\sqrt{T}) + e^{2\mu a}\Phi(-\mu\sqrt{T}-a/\sqrt{T})]\;\;\text{[Reflection Principle]}\\
\end{align}$$

At time $t$, there are two possibilities:
(a) if $max_{0 \leq r \leq t}\;S_r \geq AS_0$, then $V_t = e^{-r(T-t)}$
(b) if $max_{0 \leq r \leq t}\;S_r \leq AS_0$, then $V_t$ is the same as the time-$0$ value $V_0$ of a barrier option with time-to-maturity $T-t$ and $A'=AS_0/S_t$


## Hedging
Let $v(t, S_t)$ be the value of the barrier option at time $t$. The Fundamental Theorem and Ito Formula show that v(t, S_t satisfy the Black-Scholes PDE:

$$ rv = v_t + rSv_S + \dfrac{1}{2}\sigma^2S^2v_{SS} \\
\text{for} \;\; t \leq T \;\;\text{and}\;\; x\leq AS_0 $$

A **replicating portfolio** for the barrier option holds
(a) $v_S$ share of stock
(b) $e^{-rt}(v - v_SS)$ share of cash

provided that $S_t\leq AS_0$. Once $S_t\geq AS_0$ the portfolio convert all holdings to cash and hold till maturity.


# The Black-Scholes
## The Black-Scholes Formula
***Theorem*** Under a risk-neutral $P$, the **Fundamental Theorem** asserts that discounted share price $S_t/M_t$ is a martingale, where:

$$ dM_t = r_tM_tdt, \;\;\text{and}\;\; dS_t = \mu_t S_tdt + \sigma S_tdW_t$$

Therefore $\mu_t \equiv r_t$:

$$ \mathbb{E}[\dfrac{S_t}{M_t}] = \mathbb{E}[\dfrac{S_0}{M_0}e^{\int_0^t \mu_sds - \sigma^2t/2 + \sigma W_t - \int_0^t r_sds}] \\
\rightarrow \dfrac{S_t}{M_t} = \dfrac{S_0}{M_0}e^{- \sigma^2t/2 + \sigma W_t}$$

***Definition*** A **European contingent claim** with expiration date $T > 0$ and payoff function $f: \mathbb{R}\rightarrow\mathbb{R}$ is a tradeable asset with:
(a) share price at time $T$: $f(S_T)$
(b) discounted share price at time $t < T$: $\mathbb{E}[f(S_T)/M_T | \mathcal{F}_t]$

***Proposition*** Let $W_t$ be a standard Brownian motion and $g:\mathbb{R}\rightarrow\mathbb{R}$ is a function such that $\mathbb{E}|g(W_T)| < \infty$. Then for every $0 \leq t \leq T$:

$$ \mathbb{E}(g(W_T) | \mathcal{F}_t)=u(T−t,W_t) \;\;\text{where} \\
u(T-t, x)= \dfrac{1}{\sqrt{2\pi}} \int_{-\infty}^{\infty} g(x+\sqrt{T-t}z)e^{-z^2/2} dz $$


***Corollary*** Given $dS_t = r_t S_tdt + \sigma S_tdW_t$, the **Black Scholes Formula** shows:

$$ \mathbb{E}(f(S_T)/M_T | \mathcal{F}_t) = v(T−t,S_t)/M_T \;\;\text{where} \\
v(T-t, x)= \dfrac{1}{\sqrt{2\pi}} \int_{-\infty}^{\infty} f(xe^{\sigma\sqrt{T-t}z - \sigma^2(T-t)/2 + \int_0^T r_sds - \int_0^t r_sds})e^{-z^2/2} dz $$

Under risk-neutral $P$, the time $t$ option price $u(t,S_t)/M_T$ is a martingale. With the Ito Formula we can set the drift of $du$ to be zero and therefore derive the **Black Scholes PDE**:

$$-r_tu + u_t + r_tSu_S + \dfrac{1}{2}\sigma^2S^2u_{SS} = 0 \\
\text{with terminal condition} \;\; u(T, S_T) = f(S_T)$$


## Hedging In Continuous Times
***Definition*** A portfolio $V_t = \alpha_t M_t + \beta_t S_t$ is **self-financing** if $dV_t = \alpha_t dM_t + \beta_t dS_t$ for all $t \leq T$

***Proposition*** A portfolio $V_t$ is self-financing if and only if its discounted value $V_t/M_t$ is a martingale and satisfies:

$$ V_t/M_t = V_0/M_0 + \int_0^t\beta_s\sigma S_s/M_s \;dW_s $$


***Definition*** A **replicating portfolio** $V_t$ for a payoff function $f(S_T)$ is a self-financing portfolio such that $V_T = f(S_T)$

***Theorem*** A replicating portfolio for contingent claims $f(S_T)$ is given by:
(a) $\alpha_t = (u - u_SS_t)/M_t$ cash, and
(b) $\beta_t = u_S$ shares of stock

where u is the solution of the Black Scholes PDE satisfying $u(T, S_T) = f(S_T)$


# The Girsanov Theorem
***Proposition*** The exponential process $Z_t$ is a positive martingale.

$$ Z_t := e^{\int_0^t Y_sdW_s - \dfrac{1}{2}\int_0^t Y_s^2ds} \\
\text{given}\;\; \mathbb{E}\int_0^t Z_s^2Y_s^2 ds < \infty \;\;\forall t < \infty $$

Applying Ito Formula $Z_t = 1 + \int_0^t Z_sY_sdW_s$ and therefore  $\mathbb{E}Z_t = 1$


***Therorem*** Given $W_t$ a SBM under $P$-measure and the likelihood ratio $Z_t$, define the $Q$-measure where $dQ/dP = Z_t$. Then the **Girsanov's Theorem** states that under the $Q$-measure:
(a) $\tilde{W}_t = W_t - \int_0^t Y_sds$ is a SBM
(b) $W_t$ is a BM with time-dependent drift $\int_0^t Y_sds$

***Example 1*** Given $W_t$ a brownian motion with $W_0 \in (0, A)$, define measure $Q$ be the **conditional probability measure** on event $\{W_T = A\}$. Therefore $W_t$ is a BM with drift $W_t^{-1}dt$.

Proof. We know that $\mathbb{P}[W_T = A] = W_0/A$, therefore by change of measure:

$$\begin{align}
\dfrac{dQ}{dP}|\mathcal{F_T} &= \dfrac{\textbf{1}\{W_T = A\}}{\mathbb{P}[W_T = A]} \\
\dfrac{dQ}{dP}|\mathcal{F_{T\wedge t}} &= \mathbb{E}[(\dfrac{dQ}{dP}|\mathcal{F_T})| \mathcal{F_{T\wedge t}}] \;\;\text{[Since LR is a martingale]}\\
&= \dfrac{\mathbb{P}[W_T = A | \mathcal{F}_{T\wedge t}]}{\mathbb{P}[W_T = A]} \\
&= W_{T\wedge t}/W_0 \\
&= e^{\int_0^{T\wedge t} W_s^{-1}ds - \dfrac{1}{2}\int_0^{T\wedge t} W_s^{-2}ds} \;\;\text{[Ito Formula]} \\
\end{align}$$

Therefore Girsanov's Theorem implies that under $Q$, $\tilde{W}_t = W_t - \int_0^{T\wedge t} W_s^{-1}ds$ is a SBM.

***Example 2*** Given currency $A, B$ and their respective bank account $dA_t = r^A_tA_tdt$ and $dB_t = r^B_tB_tdt$. Define exchange rate (# B per A) $Y_t$ that $dY_t = \mu_t Y_tdt + \sigma Y_tdW_t$

***Theorem*** If $W_t$ is a SBM under measure $Q^B$ then $\mu_t = r^B_t - r^A_t$.

Proof. $Y_t(A_t/B_t)$ is a martingale only if $\mu_t = r^B_t - r^A_t$

***Theorem***

$$ \dfrac{dQ^A}{dQ^B} | \mathcal{F}_T = e^{-\sigma^2T/2 + \sigma W_T} = Y_T(A_T/B_T) $$


# Levy Process
## Poisson Process
***Definition*** A **Levy process** is a continuous-time random process $\{X_t\}_{t\geq 0}$ such that $X_0 = 0$ and:
(a) $X_t$ has stationary increments;
(b) $X_t$ has independent increments;
(c) the sample paths $t \rightarrow $X_t$ are right-continuous.

Note that Brownian motion and Poisson process are both Levy processes and the basic building blocks of Levy processes. Brownian motion is the only Levy process with continuous paths.

***Example*** Let $W_t$ be a SBM and for $a \geq 0$, the random variable $\tau_a$ is a Levy process.

$$\tau_a = inf\{t>0: W_t>a\}$$

Note that:
(a) $\tau_a$ has stationary, independent increments
(b) $\tau_{ab}$ has the same distribution as $b^2\tau_a$

***Definition*** A **Poisson process** with rate $\lambda > 0$ is a Levy process $N_t$ such that for all $t \geq 0$ the random variable $N_t$ follows Poisson distribution with mean $\lambda t$:

$$ P[N_t = k] = \dfrac{(\lambda t)^k}{k!}e^{-\lambda t} $$

***Proposition*** If $X, Y$ are independent Poisson distributions with mean $\lambda, \mu$, then $X+Y \sim Poisson(\lambda + \mu)$.

Proof. $P(X+Y=n) = \sum_{m=0}^nP(X=m \;\;\text{and}\;\; Y=n-m)$

***Corollary*** IF $N_t, M_t$ are independent Poisson processes with rates $\lambda, \mu$ then the **superposition** $N_t + M_t$ is a Poisson process with rate $\lambda + \mu$

***Proposition*** Every discontinuity of a Poisson process is of size $1$

***Proposition*** Let $N_t$ be a Poisson process of rate $\lambda > 0$, and let $\xi_i$ be an independent sequence of i.i.d. Bernoulli−$p$ random variables. Then the **Thinning Theorem** states that $N^S_t, N^F_t$ are independent Poisson processes with rates $\lambda p, \lambda (1-p)$:

$$ N^S_t = \sum_{i=1}^{N_t} \xi_i \sim Poission(\lambda p) \\
N^F_t = \sum_{i=1}^{N_t} (1 - \xi_i) \sim Poission(\lambda(1-p)) $$

***Theorem*** If $n \rightarrow \infty$ and $p_n \rightarrow 0$ in such a way that $np_n \rightarrow \lambda > 0$, then the **Law of Small Numbers** states that the $Binomial(n, p_n)$ distribution converges to the $Poisson(\lambda)$ distribution.

***Proposition*** If $N_t$ is a rate−$\lambda$ Poisson process, then for any real number $\theta$ the process $Z_t :=e^{\theta N_t + (\lambda - \lambda e^{\theta})t}$􏰍 is a martingale.

***Theorem*** Define $Q$ with likelihood ratio $Z_t$ such that $dQ/dP | \mathcal{F}_t = Z_t$. Then under $Q$ the process $N_t$ is a rate-$-\lambda e^{\theta}$ Poisson process.


## Compound Poisson Process
***Definition*** A **compound Poisson process** $X_t$ is a Levy process of the form:

$$X_t = \sum_{i=1}^{N_t} Y_i$$

Where $N_t$ is rate-$\lambda$ Poisson process and $Y_i$ are i.i.d. random variable independent of $N_t$. The distribution $F_{Y}$ is the **compounding distribution** and the measure $\lambda \times F_{Y}$ is the **Levy measure**.

At each $T_i \in N_t$, a random $Y_i$ is draw from $F_{Y}$. $X_t$ is the sum of all draws made by time $t$

***Proposition*** If $\psi(\theta) = \mathbb{E}e^{\theta Y_i} < \infty$, then $\mathbb{E} e^{\theta X_t} = e^{-t\lambda (1- \psi(\theta))}$, and $\theta \in \mathbb{R}$, $Z_t^{\theta} = e^{\theta X_t - \lambda t(\psi(\theta)-1)}$ is an **exponential martingale**.


## Poisson Point Process
***Definition*** Let $\mu$ be a $\sigma$−finite Borel measure on $\mathbb{R}^n$. A **Poisson point process** $\mathcal{P}$ with intensity measure $\mu$ is a collection $\{N_B\}_{B\in\mathcal{B}}$ of extended nonnegative integer-valued random variables such that
(A) If $\mu(B) = \infty$ then $N_B = \infty$ a.s.
(B) If $\mu(B) < \infty$ then $N_B \sim Poisson(\mu(B))$
(C) If $\{N_i\}_{i\in\mathbb{N}}$ are pairwise disjoint, then the r.v.s $N_{B_i}$ are independent, and $N_{\cup_i B_i} = \sum_{i=1}^{\infty} N_{B_i}$

***Proposition*** The point process $(T_n, Y_n)$ associated with a CPP is a **Poisson point process** with intensity measure $Lebesgue \times v$, where $v=\lambda F$ is the Levy measure for the CPP.

***Theorem*** Let $X_t$ be any Levy process, and let $J$ be the random set of points $(t,y) \in [0,\infty) \times \mathbb{R}$ such that the Levy process $X$ has a jump discontinuity of size $y$ at time $t$, i.e.,

$$X_t − X_{t−} = y $$

Then $J$ is a Poisson point process with intensity measure $Lebesgue \times v$ where $v$ is a $\sigma$−finite measure called the Levy measure of the process.

<br />


<br />

# <span id="04">Credit Risk Model</span> <sup>[&#8634;](#nav)</sup>
# Standard Simulation Model on Credit Portfolio
## Credit Risk
Lenders, such as banks, are subject to many kinds of risks. among which credit risk is the most likely to cause bank failure.

* Credit risk
* Market risk
* Operation risk
* Reputation risk

<br />

Each loan is part of a legal agreement that requires the borrower to pay interest and repay principle on schedule, while some borrowers are required to obey specified `covenants`, such as maintaining earning above a certain threshold.

If the borrower fails to follow the agreement, the lender holds the borrower to be in default, which can be `money default` or `covenant default`. Purchaser of public bonds only experiences money default.

At default, the loan agreement calls for fee to be paid by the borrower, gives the bank power to seize collateral (for `secured loans`), and has a `cross default` provision (where all loans are in default once one loan is in default).

In the 20th century, most banks did not define default until they discovered a model that could help them manage credit risk.

<br />

## Rating Agencies

There are 3 major `Nationally Recognized Statistical Rating Organizations` (NRSRO) to which firms pay to rate their bonds to increase liquidity.

* Standard & Poor
* Moody's
* Fitch

Under S&P ratings, the grades are:

* Investment grade: AAA, AA, A, BBB
* Non-investment grade: BB, B, CCC, CC
* Selectively defaulted: SD
* Defaulted: D

<br />

## D and PD

Let `D` be the default indicator of a loan, taking only two values: 0 and 1. `PD` is the probability of default annually.

$$PD = P[D = 1] = \mathbb{E}D$$


By mathematical identity:
* Knowing PD, we can simulate D by a Bernoulli Distribution with parameter as PD.
* Given data on D, we can calculate the implied PD.

In a portfolio of N firms, the portfolio default rate, DR, equals:

$$DR = \dfrac{\sum{D}}{N}$$

<br />

## Exposure, Recovery and LGD

`Exposure` is the amount that is owed to the borrowers. `Recovery` is measured in either of two ways:

* Market price of the loan at the time of default
* Discounted future cash flows back to the time of default

<br />

`LGD` (Loss Given Defaults) is a random variable with values usually between 0 and 1:

$$LGD = 1 - \dfrac{Recovery}{Exposure}$$

For a defaulted loan, there are two ways to measure recovery/LGD. For a current loan, there is a distribution for LGD. The expectation is written as:

$$\mathbb{E}LGD$$

US investment grade bond LGD is about 0.20%, while non-investment grade is about 3.60%. Bank loans are almost alwasy senior to bonds and have lower LGD.
<br />

## Loss and EL

`Loss` is measured as a fraction of exposure:

$$Loss = D \times LGD$$

`EL` is the expected loss. Because D and LGD are indepndent, so:

$$\mathbb{E}L = \mathbb{E}[D \times LGD] = PD \times \mathbb{E}LGD$$

Lenders often need to estimate and include `EL` in the spread they charged.

$$Spread = RiskFreeRate + \mathbb{E}L$$

<br />

## Change Of Variable

Note the LGD is often measured in fractions. To change the measure to dollar amount, we need to use the Chain Rule.

Given the pdf of LGD:

$$pdf_{LGD}[x]$$

We define the function g such that:

$$LGD^{dollar} = g(LGD) = LGD \times Exposure$$

Hence the function g-inverse is:

$$LGD = g^{-1}(LGD^{dollar}) = \dfrac{1}{Exposure} \times LGD^{dollar}$$

The partial derivative can be expressed as:

$$\dfrac{\partial g^{-1}(x)}{\partial x} = \dfrac{1}{Exposure} $$

<br />

By definition:

$$cdf_{LGD^{dollar}}[x] = P[LGD^{dollar} < x] = P[LGD < g^{-1}(x)] = cdf_{LGD}[g^{-1}(x)]$$

Taking derivative on both sides and with chain rule:

$$pdf_{LGD^{dollar}}[x] = pdf_{LGD}[g^{-1}(x)] \times |\dfrac{\partial g^{-1}(x)}{\partial x}|$$

Finally:

$$pdf_{LGD^{dollar}}[x] = pdf_{LGD}[\dfrac{x}{Exposure}] \times \dfrac{1}{Exposure} $$

<br />

## Simulate Portfolio Loss On One Single Loan

We know that:

$$Loss = D \times LGD$$

To simulate loss, we first simulate D:
```
Draw x ~ Uniform[0, 1]
    If x < PD, then D = 1
    Else D = 0
```
Then simulate LGD based on the pdf of LGD. Multiple each D and LGD to get Loss. Repeat the process to produce a distribution of Loss.

<br />

## Simulate Portfolio Loss On N Independent Loan

Assume the default of each of the N loan is independent and have the same probability of default, PD:

$$D_{i} \sim Bernoulli[PD]$$

Then the total number of defaults follows binomial distribution:

$$\sum D_{i} \sim Binomial(PD, N)$$

$$var\sum D_{i} = N \times PD \times (1-PD)$$

However, based on historically data, the variance is much higher than that of the binomial distribution. Hence default correltion needs to be introduced.

<br />

## Simulate Portfolio Loss On N Correlated Loan

Assume that there is a latent unobserved variable z<sub>i</sub> that is responsible for the default of firm i, i.e. firm i defaults if:

$$z_{i} < \Phi^{-1}(PD_{i})$$

Assume any two firms i and j are jointly normal. Denote the correlation between z<sub>i</sub> and z<sub>j</sub>:

$$ \rho_{i, j} $$

Let r<sub>i, j</sub> be the correlation between asset return of firm i and j, we know that almost certainly:

$$ \rho_{i, j} < r_{i, j} $$

Denote `PDJ` as the probability that both firm i and j default:

$$ PDJ = P[D_{i} = 1, D_{j} = 1] = \int_{-\infty}^{\Phi^{-1}[PD_{i}]} \int_{-\infty}^{\Phi^{-1}[PD_{j}]} \phi_{2}(z_{i}, z_{j}, \rho_{i, j}) \,dx\,dy $$

To calculate PDJ with python:
```python
import numpy as np
from scipy.stats import norm
from scipy.stats import multivariate_normal


PD1, PD2 = 0.1, 0.2
mean = [0, 0]
cov = [[1, .5], [.5, 1]]

result = multivariate_normal(mean, cov)
PDJ = round(result.cdf(np.array([norm.ppf(PD1),
                                 norm.ppf(PD2)])), 4)
print("Pr[D1=1, D2=1]:", PDJ)
```
Returns:
```python
Pr[D1=1, D2=1]: 0.0515
```
Now that we have the D<sub>i</sub>, we can simulate portfolio loss rate, given the LGD distribution and exposures for each firm.

$$ Portfolio Loss Rate = \dfrac{\sum D_{i} \times LGD_{i} \times Exposure_{i}}{\sum Exposure}$$

Denote `Dcorr` to be the correlation between D<sub>i</sub> and D<sub>j</sub>:

$$Dcorr[D_{i}, D_{j}] = \dfrac{cov[D_{i}, D_{j}]}{\sqrt{var[D_{i}]var[D_{j}]}}  \\\\
= \dfrac{PDJ - PD_{i}PD_{j}}{\sqrt{PD_{i}(1-PD_{i})PD_{j} (1-PD_{j})}}$$

<br />

Note that holding PD<sub>i</sub>, PD<sub>j</sub> fixed:
* greater `Dcorr` => greater `PDJ`
* greater &rho; => greater `PDJ`
  * &rho; between -1 and 1 => PDJ between 0 and min[PD<sub>i</sub>, PD<sub>j</sub>]

<br />

## Copula

When we model more than three firms, pair-wise correlation is not enough to determine the entire distribution of outcomes. For example, there are N PD's and N(N-1)/2 pair-wise correlations while we want to calculate 2<sup>N</sup> outcomes. Hence we introduce the `Gauss copula` which helps describe the group-wise correlations.

Consider a set of multivariate normals:

$$ (Z_1, Z_2, ..., Z_N) $$

The quantiles of the set are uniformly distributed by definition:

$$ (\Phi(Z_1), \Phi(Z_2), ..., \Phi(Z_N)) \sim (U_1, U_2,, ..., U_3)$$

The `copula` of the set (Z<sub>1</sub>, Z<sub>2</sub>, ..., Z<sub>N</sub>) is defined as the joint cumulative distribution function of (&#934;(Z<sub>1</sub>), &#934;(Z<sub>2</sub>), ..., &#934;(Z<sub>N</sub>)):

$$\mathbb{C}_{Z_i}(\vec{x}) = cdf_{\Phi(\vec{Z_i})}(\vec{x}) \\\\
= P[\Phi(Z_1) \leq x_1, \Phi(Z_2) \leq x_2, ..., \Phi(Z_N) \leq x_N] \\\\
= P[Z_1 \leq \Phi^{-1}(x_1), Z_2 \leq \Phi^{-1}(x_2), ..., Z_N \leq \Phi^{-1}(x_3)] \\\\
=cdf_{\vec{Z_i}}(\Phi^{-1}(\vec{x}))$$

The `Gauss copula` is as follow. Note that among all possible copula, the Central Limit Theorem defines and supports the Gauss copula:

$$ \mathbb{C}^{Gauss}_{Z_i}(\vec{x}) = cdf^{Gauss}_{\vec{Z_i}}(\Phi^{-1}(\vec{x})) = \Phi(\Phi^{-1}(x_1), \Phi^{-1}(x_2), ... , \Phi^{-1}(x_N))$$


<br />

In fact, the copula does not contain any information on the marginal distribution. Here we set the marginal distribution F<sub>Z</sub> to follow standard normal only as an example, but it can be anything continuous such that:

$$ F(Z_i) \sim U_i$$

And so:

$$\mathbb{C}_{Z_i}(\vec{x}) = cdf_{F(\vec{Z_i})}(\vec{x}) \\\\
= P[F(Z_1) \leq x_1, F(Z_2) \leq x_2, ..., F(Z_N) \leq x_N] \\\\
= P[Z_1 \leq F^{-1}(x_1), Z_2 \leq F^{-1}(x_2), ..., Z_N \leq F^{-1}(x_N)] \\\\
=cdf_{\vec{Z_i}}(F^{-1}(\vec{x}))$$

<br /><br />

In the context of default modeling, we assume that each company's default follows Bernoulli and simulate with standard normal distribution:

$$P[D_{i}=1] = P[Z_{i}<\Phi^{-1}(PD_{i})] = PD_{i} \\\\  P[D_{i}=0] = P[Z_{i}\geq\Phi^{-1}(PD_{i})] = 1-PD_{i}$$

The probability of all firms default at the same time is by definition:

$$P[\vec{D}=1] = cdf_{\vec{Z_i}}(\Phi^{-1}(\vec{PD}))$$

Note that given a pair-wise correlation matrix &Sigma;, this probability can take any values between 0 and the lowest single firm default probability.

$$P[\vec{D}=1] \in [0, min(\vec{PD_{i}})]$$

Now we assume all firms'z are connected by the `Gauss copula`, which suggests a single value for the probability of all defaulting.

$$\mathbb{C}^{Gauss}_{Z_i}(\vec{PD}) = cdf^{Gauss}_{\vec{Z_i}}(\Phi^{-1}(\vec{PD})) = \int_V \phi_{N}[\vec{z_{i}}, \Sigma] \,d\vec{z_{i}} \\\\
V = \cup_{i = 1}^{N} \,\, (-\infty, \Phi^{-1}(PD_i)]$$

<br />

With python we can either numerically evaluate the integral or use simulation to calculate the probability that all firms default at the same time.
``` python
import numpy as np
from scipy.stats import norm
from scipy.stats import multivariate_normal

np.random.seed(9999)
PD = [.5, .4, .3, .2, .1]
mean = [0, 0, 0, 0, 0]
cov = [[1, .05, .1, .15, .2],
       [.05, 1, .25, .3, .35],
       [.1, .25, 1, .4, .45],
       [.15, .3, .4, 1, .5],
       [.2, .35, .45, .5, 1]]

result = multivariate_normal(mean, cov)
PDA = round(result.cdf(np.array(norm.ppf(PD))), 4)
print('Probability Of All Default:', PDA)

N = 10000
simulation = norm.cdf(np.random.multivariate_normal(mean, cov, N))
D = np.array(np.sum((simulation < PD), axis=1).tolist())

PDA_simulated = round(np.count_nonzero(D == 5)/N, 4)
print('Probability Of All Default (Simulated):', PDA_simulated)

DR = round(sum(D)/(5 * N), 4)
print('Average DR:', DR)
```
Returns:
```python
Probability Of All Default: 0.017
Probability Of All Default (Simulated): 0.0168
Average DR: 0.3014
```

Note that the compared to the other copulas, the Gauss copula requires only a pair-wise correlation matrix and the PD to tell a lot of information. Most of the times the Gauss copula has not been shown invalid, while the calibration of the marginals and correlation matrix are often proved erroneous.

<br />

## Simulate Rating Transitions

The default model only has two states, 0 and 1:

$$P[0 \rightarrow 1] = PD \\\\
P[0 \rightarrow 0] = 1-PD \\\\
P[1 \rightarrow 1] = 1 \\\\
P[1 \rightarrow 0] = 0$$

To simulate rating transitions, we require two matrix:
* Transition Matrix: $$P[i \rightarrow j], \forall i, j$$
* Cost Matrix, e.g. the loss due to deterioration of borrowers: $$cost[i \rightarrow j], \forall i, j$$

<br />

# Factor Model

## Single Factor Model

We construct the `single risk factor` model with latent variable Z<sub>i</sub>:

$$ Z_i = -\sqrt{\rho_i}Z + \sqrt{1-\rho_i}X_i $$

The pair-wise correlation between two firms i and j's latent variables is:

$$ corr[Z_i, Z_j] = \rho_{i, j} =  \sqrt{\rho_i\rho_j} $$

Where:
* Z and X<sub>i</sub> are Independent
* Z is the `systematic factor` that affects all firms. If Z increase, all Z<sub>i</sub> decrease and become more likely to default. Z summarizes the effects of all observable macroeconomic factors plus the effects of unobservable factors.
* X<sub>i</sub> is the `idiosyncatic factor` that affects only firm i's latent variable
* Z<sub>i</sub> ~ N(0, 1) by construction
* {Z<sub>i</sub>} are jointly normal and connected by a `Gauss copula`

## cDR and Vasicek

Define `Conditional (Expected) Default Rate` (cDR) as:

$$cDR_i[z] = P[Z_i < \Phi^{-1}[PD_i] | Z = z] $$

This gives the final form of cDR, which is called the `Vasicek` formula, named after Oldrich Vasicek. Note that the Vasicek formula is monotonic in z and in PD, i.e., higher the z/PD, higher the cDR.

$$ cDR_i[z] = \Phi[\dfrac{\Phi^{-1}[PD_i] + \sqrt{\rho_i}z}{\sqrt{1-\rho_i}}]$$



The expected default rate for firm i is always PD<sub>i</sub>, since:

$$ D_i \sim Bernoulli (PD_i) $$

However, when Z is known, the expected default rate is cDR<sub>i</sub>. Firms are now uncorrelated as Z is known:

$$ (D_i | Z = z) \sim Bernoulli (cDR_i[z]) $$

If there are large numbers of identical firms with uniform PD and &rho;, the default rate of such asymptotic portfolio follows the unconditional `Vasicek distribution`.

$$ cDR \sim Vasicek[PD, \rho] $$

The unconditional `Vasicek pdf` can be derived with change-of-variable technique. Note that we eliminate z and the pdf only has parameter PD and &rho;:

$$ pdf_{cDR}[cDR] = \phi[\dfrac{\sqrt{1-\rho}\,\Phi^{-1}[cDR] - \Phi^{-1}[PD]}{\sqrt{\rho}}]\dfrac{\sqrt{1-\rho}}{\sqrt{\rho}\,\phi[\Phi^{-1}[cDR]]}, \;\;x \in [0, 1]$$

The mean of cDR is PD:

$$\mathbb{E}cDR = PD $$

## Multi-factor Model

Suppose that there are two jointly normal systematic risk factors &psi; and &omega;, and that there are two group of firms depending on each of the factors:

$$ Z_{i}^{\psi} = -\sqrt{\rho^{\psi}}\psi + \sqrt{1-\rho^{\psi}}X_i^{\psi} \\\\
Z_{j}^{\omega} = -\sqrt{\rho^{\omega}}\omega + \sqrt{1-\rho^{\omega}}X_j^{\omega}$$

Between the two groups:

$$ corr[Z_{i}^{\psi}, Z_{j}^{\omega}] = \sqrt{\rho^{\psi}\rho^{\omega}}corr[\psi, \omega] $$

Note that:
* If corr[&psi;, &omega;] = 1, this becomes the single factor model and that:

$$ corr[Z_{i}^{\psi}, Z_{i}^{\omega}] =\sqrt{\rho^{\psi}\rho^{\omega}}$$

* If corr[&psi;, &omega;] < 1, the cross-correlations are less than that in the single factor case. It is called `diversification`.
* With multi-factor model, risk becomes `sub-additive`, as oppose to `additive` in the single factor models. This means that the risk in the portfolio is less than the sum of the cDRs'.
* The `Moody's Factor Model` attribute each Z<sub>i</sub> to about 250 factors, along with a firm-specific idiosyncratic factor.

## Basel II Capital formula

The `Bank For International Settlements` is in Basel, Switzerland. The `Basel Committee on Bank Supervision` drafted legislation requiring banks to hold minimum capital, e.g. Basel II, Basel III, etc.

The `Basel II` formula is an `Asymptotic Single Risk Factor` model, where the portfolio is large enough for the Law of Large Number to work and it generalizes the Vasicek Distribution and include a diverse choice of PD and &rho; within the portfolio. The core of the capital requirement for `credit capital` is the inverse CDF of Vasicek Distribution.

$$ K = [LGD \times \Phi[\dfrac{\Phi^{-1}[PD] + \sqrt{R} \Phi^{-1}[0.999]}{\sqrt{1-R}}] - LGD \times PD] \times (\dfrac{1 + (M - 2.5) \times b}{1 - 1.5 \times b})$$

Inverse Vasicek (with parameter PD and &rho;):

$$ cdf^{-1}_{Vasicek}[x] = \Phi [\dfrac{\Phi^{-1}[PD] + \sqrt{\rho}\Phi^{-1}[x]}{\sqrt{1-\rho}}]$$

Note:
* K is the capital requirement per dollar of wholesale loan.
* LGD is the average LGD in historical downturn conditions
* R (correlation) = 0.12 + 0.12 x exp(-50 x PD)
* b = [ 0.11852 - 0.05478 x log (PD) ]<sup>2</sup>
* M is maturity

Making sense of the Basel II formula:
* Capital requirement is for `loss`, as oppose to only default, hence the formula multiplies by LGD.
* Capital requirement is for `unexpected loss`, hence the formula subtracted the expected loss LGD X PD. The `expected` portion is handled by bank reserves.
* Loans might deteriorate without defaulting, hence a `maturity adjustment` is added to impose higher capital for longer maturity loan.
* The estimation of PD and LGD is performed by the banks and supervised by bank supervisor.

<br />

# Estimation, Statistical Test and Overfit

## Estimating PD

Firms differ widely in their credit quality, and PD tend to change over time as well. So a firm's PD is neither known or fixed. We analyze analogous firms with `identical credit ratings` to estimate PD.

Method 1, for all A-rated firms in the dataset:

$$ Annual PD = \dfrac{Defaults Next Year}{TotalNumberOfFirms} $$

Method 2, for all A-rated firms in the dataset:

$$ Average PD = \dfrac{AllHistoricalDefaults}{TotalNumberOfFirms} $$

Method 3, estimate PD as a parameter in a pdf describing A-rated firms. This tries to find a distribution that best fits the data. We will focus on this method.

$$ PD = Best\,\,Estimate\,\,Of\,\, Parameter $$

## Method Of Moments

Given a dataset {X<sub>i</sub>}<sub>N</sub>, we set the moments of the Vasicek distribution equal to the moments of the data.

First moment:

$$ \mathbb{E}_{vasicek}X = PD = \dfrac{\sum X_i}{N}$$

Second moment (unbiased, using N-1 in denominator):

$$ \mathbb{V}_{vasicek}X = \int_0^1 (x - PD)^2 pdf_{vasicek}[x, PD, \rho]dx = \dfrac{\sum (X_i - PD)^2}{N-1} $$

Note:
* The method of moment matches the broad features of distribution with the data
* The solution is not unique. Choices can be made between central moment/raw moment, lower moment/higher moment.
* By Jensen's Inequality, functions of moments are not moments of functions

## Maximum Likelihood Estimation

The MLE method chooses parameter values that make the data most likely under the assumed distribution. MLE matches the distribution to the data `as a whole`, as oppose to M.o.M. which only matches the `moments`. The MLE fits the `PDF` to the `dataset`.

When data is not highly dispersed, however, the MLE estimate tend to be close to the M.o.M. estimate.

The MLE method is biased estimate that choose parameters that maximize the `likelihood function`. Given a dataset {X<sub>i</sub>}<sub>N</sub>, we assume the true default rates follow Vasicek distribution. The likelihood function is:

$$ L[PD, \rho] = \prod pdf_{vasicek}[X_i, PD, \rho]$$

Often we try to maximize the log-likelihood function, i.e. find PD and &rho; such that:

$$ \dfrac{\partial \log L[PD, \rho]}{\partial PD} = 0, \;\; \dfrac{\partial \log L[PD, \rho]}{\partial \rho} = 0 $$

## Hypothesis Testing & Wilks' Theorem

We does not assert truth, as truth is often unknown. With a given set of data, we can only assert some models are `better` in predicting the future behavior of similar data.

We called the simpler model the `null hypothesis`, the more complicated ones the `alternative hypothesis`. The null generally nests under the alternative, i.e. the alternative becomes the null when some parameters are set to certain values.

We prefer the null, because it is `simpler`, and by doing so we avoid `Type 1 error`, which is the rejection of a true null.

Hence we only reject the null if the alternative fits the data `significantly better` through a statistical test.

`Wilks Theorem` asserts that if:

* There is an asymptotic amount of data
* The null hypothesis is true

Then `D` has a distribution that approaches the &chi;<sup>2</sup> distribution (with df = number of extra parameters in the alternative), given dataset {X<sub>i</sub>}<sub>N</sub>:

$$ D = - 2 \log \dfrac{L_0}{L_1} = 2(\log L_1 - \log L_0) $$

The likelihood ratio is defined as follow. It is less or equal than 1 as the alternative is more flexible, and it leads to more probability densities given certain data:

$$ \dfrac{L_0}{L_1} = Likelihood\;\;Ratio \leq 1 \\\\
L_0 = max_{MLE}[\; pdf[\; X_i's \;|\; Null\;]\;] \\\\
L_1 = max_{MLE}[\; pdf[\; X_i's \;|\; Alternative\;]\;]$$

<br />

We reject the null hypothesis if D statistic is a tail observation that either the null is not true or the null is true and something (type 1 error) unlikely happen. We reject the null when:

$$ D > Critical\;\; Value_{95th\;percentile}^{df} $$

For example when df = 1, the critical value = 3.84, we will reject the null with 95% confidence when:

$$ D > 3.84 $$

## Overfit

An `overfit` model makes worse forecast than a simpler model.

We assume the population data (X, Y) follows bivariate normal distribution:

$$ X, Y \sim N^2(0, \Sigma=\begin{bmatrix}1 & \rho \\\\ \rho & 1\end{bmatrix}) $$


Given &rho;, the population regression line is:

$$ \hat{Y} = \rho X $$

The sample regression line is:

$$ \hat{Y} = bX + a $$

From a sample of 30 observations of (X, Y), `ordinary least square` (OLS) is performed to find the in-sample p-value for the coefficient and R<sup>2</sup>. MSE is used to evaluate forecast error.

* When &rho; = 0.8, the sample regression line (yellow) is close to the population regression line (red):

![image1.png](04_credit_risk_model/03-image1.png)

* When &rho; = 0.2, the sample regression line does NOT match well.

![image2.png](04_credit_risk_model/03-image2.png)

This shows that when the population has a week relationship (&rho; = 0.2), estimates of slope are more dispersed.  

<br />
Now we look at the relationship between statistically significance and MSE. The population `Mean-Squared Error` (MSE) is an `out-of-sample` measure of forecast errors. The population MSE does NOT depend on any in-sample data:

$$MSE = \int_{-\infty}^{+\infty} \int_{-\infty}^{+\infty} (Y - \hat{Y})^2 \;pdf[X, Y]\;dXdY = 1 + a ^2 + b ^2 - 2b \rho$$

We can see that the population regression (b = &rho;, a = 0) would minimize MSE, by taking partial derivatives. We can also see that higher the &rho;, lower the MSE.

$$ \dfrac{\partial MSE}{\partial a} = 0 \rightarrow a = 0, \;
\dfrac{\partial MSE}{\partial b} = 0 \rightarrow b = \rho$$

<br />

A regression is significant (at 95% confidence) if the p-value for the coefficient b is less than 0.05.

We have observed that when population has a `weak relationship` (&rho; = 0.2):
* Forecasts by `significant regressions` tend to have `greater` MSE.
* Forecasts by `regressions with higher R-square` tend to have `greater` MSE.

This is because the strong relationship suggested by the regression does NOT forecast the week population relationship well.

When population has a `strong relation` (&rho; = 0.8), however, the significant regression/high R-square holds out-of-sample.

<br />

# Conditional LGD Risk

## cLGD

The history of `bond` LGD shows that LGD is elevated when default rate is elevated. The elevation is shown to be moderate and similar across different debt types:

$$ DR \uparrow \;\;\rightarrow LGD \uparrow $$

It is important to model LGD appropriately in different economic conditions. Like cDR, we define `cLGD`:

$$ Loss = D \times LGD\\\\
\mathbb{E}L = PD \times \mathbb{E}LGD\\\\
cLoss = cDR \times cLGD $$

Note that:

$$\mathbb{E}cDR = PD\\\\
\mathbb{E}cLoss = \mathbb{E}L\\\\
however,
\mathbb{E}cLGD \neq \mathbb{E}LGD $$

There are two ways to calculate ELGD:

$$\mathbb{E}LGD = \dfrac{\mathbb{E}L}{PD} = \mathbb{E} \dfrac{cDR \times cLGD}{PD}$$

Futhermore,

$$\mathbb{E}cLGD < \mathbb{E}LGD $$

Where:
* EcLGD is the average LGD over conditions
* ELGD is the average LGD over different loans
* `ELGD is higher than EcLGD` because when cLGD is higher, cDR/PD is also higher, which increase the probability weight on the higher cLGDs, while in EcLGD, higher cLGD does not have higher weight.


## Frye-Jacobs
Modeling cLGD separately from cDR introduces complexity and potential overfit to the cLoss model. Instead, the `Frye-Jacobs` LGD function assumes that both cDR and cLoss follow Vasicek distribution, and infers cLGD as a function of cDR.  

Frey-Jacobs assumptions:

1. cDR and cLoss are `comonotonic`.
    * If cDR goes up, cLoss must go up.
    * If cDR is in its q<sup>th</sup> quantile, then cLoss must also be in its q<sup>th</sup> quantile. This implies that there is a cLGD function of cDR:

    $$ cLGD[cDR] = \dfrac{F^{-1}_{cLoss}[F_{cDR}\;[cDR]\;]}{cDR} $$

2. `cDR` follows Vasicek distribution, which stems from the simplest portfolio structure:
    * Large number of Firms
    * Each firm same PD
    * Each pair-wise &rho; the same (same PDJ)
    * Gauss copulas

$$ cDR \sim Vasicek [PD, \rho] $$



3. Distribution of `cLoss` does NOT depend of the definition of default.
    \times This implies the distribution of cLoss `does not` have separate parameters for PD and ELGD. It `does` have a parameter EL.

4. `cLoss` follows Vasicek distribution

$$ cLoss \sim Vasicek [PD, \rho] $$

5. `cLoss` and `cDR` have the same &rho; parameter.
    \times This ensure that the LGD function is `monotonic`

Finally,

$$ cLGD[cDR] = \dfrac{\Phi[\Phi^{-1}[cDR] - k]}{cDR}, where \;\; k = \dfrac{\Phi^{-1}[PD] - \Phi^{-1}[\mathbb{E}L]}{\sqrt{1-\rho}}]$$

Observations:
1. cLGD is strictly monotonic with range (0, 1), for all k

$$ \dfrac{\partial LGD[DR]}{\partial DR} > 0, \forall\; k $$

2. cLGD increases slowly, and similarly for all k, at low cDR
3. Elasticity is greatest for loans wth low LGD.

$$ Elasticity = \dfrac{\dfrac{\partial LGD[DR]}{\partial DR}}{\dfrac{LGD[DR]}{DR}} $$

## Frye-Jacobs: Develop Alternative Hypothesis

Introduce an additional sensitivity parameter to test the `slope` of the LGD function.

We know that:

$$ \mathbb{E}L = \mathbb{E}[cDR \times cLGD[cDR]] $$

In integration form:

$$ \mathbb{E}L = \int_0^1 x \times cLGD[x] \times pdf_{cDR}[x, PD, \rho] \;dx $$

Bring in the Frye-Jacobs cLGD function:

$$ \mathbb{E}L = \int_0^1 \Phi[\Phi^{-1}[x] - \dfrac{\Phi^{-1}[PD] - \Phi^{-1}[\mathbb{E}L]}{\sqrt{1-\rho}}] \times pdf_{cDR}[x, PD, \rho] \;dx $$

Note that EL is in both lhs and rhs, divide both EL by ELGD<sup>a</sup>:

$$ \mathbb{E}L = \int_0^1 \mathbb{E}LGD^a \Phi[\Phi^{-1}[x] - \dfrac{\Phi^{-1}[PD] - \Phi^{-1}[\dfrac{\mathbb{E}L}{\mathbb{E}LGD^a}]}{\sqrt{1-\rho}}] \times pdf_{cDR}[x, PD, \rho] \;dx $$

Note that we have identified a new LGD function:

$$cLGD[cDR] = \dfrac{\mathbb{E}LGD^a \Phi[\Phi^{-1}[cDR] - \dfrac{\Phi^{-1}[PD] - \Phi^{-1}[\dfrac{\mathbb{E}L}{\mathbb{E}LGD^a}]}{\sqrt{1-\rho}}]}{cDR} $$

Analyzing the choice of a:
* When a = 0, the cLGD function is the Frye-Jacob formula.
* When a = 1, cLGD = ELGD, which implies cLGD does not depend on conditions:

$$ cLGD[cDR] = \mathbb{E}LGD $$

## Frye-Jacobs: Hypothesis Test

We introduce `finite portfolio`,  which brings randomness into the D's and LGD^{dollar}s.
* We assume the finite portfolio is uniform and all N loans have the same PD and &rho;
* We assume that given portfolio cDR, the number of defaults is binomial:

$$ \sum D \sim Binomial (cDR, N) $$

* We assume that LGD is normally distributed around cLGD, with &sigma; = 0.2. Note under this assumption, ELGD = cLGD which correspond with a = 1.

$$ LGD \sim N(cLGD [cDR], \sigma^2) $$

Under finite portfolio, the probability of 0 defaults is:

$$ P[\sum D = 0] = \int_0^1 (1-x)^N pdf_{cDR}[x] \;dx$$

When conditional on cDR and &Sigma; D > 0, the `average portfolio LGD rate` is normal:

$$ LGD_{portfolio} \sim N(cLGD [cDR], \dfrac{\sigma^2}{\sum D})$$

Let Y ~ N(0, 1) be a standard normal variable, then LGD becomes:

$$ LGD = cLGD[cDR] + \dfrac{\sigma}{\sqrt{\sum D}}Y $$

Now calculate Loss based on DR and LGD:

$$ Loss = \dfrac{\sum D}{N} \times LGD = \dfrac{cLGD[cDR]\sum D + \sigma Y\sqrt{\sum D}}{N}$$

Use change-of-variable technique to calculate the pdf for Loss:

$$ pdf_{Loss}[x] = pdf_Y[g^{-1}(x)] \times |\dfrac{\partial g^{-1}(x)}{\partial x}|$$

Where:

$$ g^{-1}(Loss) = Y = \dfrac{N Loss + cLGD[cDR]\sum D}{\sigma\sqrt{\sum D}} \\\\
|\dfrac{\partial g^{-1}(x)}{\partial x}| = \dfrac{N}{\sigma\sqrt{\sum D}}$$

Finally, the pdf of loss conditional on &Sigma; D and cDR:

$$ pdf_{Loss | \sum D, cDR}[x] = \dfrac{N}{\sigma\sqrt{\sum D}} \phi[\dfrac{N x + cLGD[cDR]\sum D}{\sigma\sqrt{\sum D}}] $$

Removing the conditional, the distribution of loss in a uniform portfolio, with N loans, same PD and &rho; and the cLGD function, becomes:

$$ pdf_{Loss}[x] = \int \sum_{\sum D = 1}^{N} pdf_{Loss | \sum D, cDR}[x] \times pmf_{\sum D | cDR}[\sum D] \times pdf_{cDR}[cDR] \;dcDR \\\\
where\;\; pmf_{\sum D | cDR}[\sum D] = \binom{N}{\sum D}cDR^{\sum D}(1-cDR)^{N-\sum D}$$

Here is a plot of the the unconditional loss density in a finite (N = 10) portfolio in red and loss density in an infinite portfolio (Vasicek) in blue. (note that the plot use D to denote &Sigma; D):

![image3.png](04_credit_risk_model/03-image3.png)

Now we have the pdf for loss, we an test the hypothesis:

* H<sub>0</sub>: a = 0
* H<sub>1</sub>: a = MLE Based On Moody's Loss data

As a result MLE(a) = 0.01 based on all loan data and the test failed to reject the null. Same with other bonds and bonds/loans data combination. We conclude that the Fyre-Jacob model is consistent with Moody's data


# Vender Estimation

## Distance-To-Default and EDF

Robert Merton argues that:
* the default of firm i depends on its asset return
    * Merton asserts that a firm defaults if and only if the value of its asset drops below the value of its liability, i.e. its asset return is too low
* joint default of firm i and j depends on PD and asset return correlation

Moody's suggests that loan contains the option to default, and attempts to use risk-neutral probability to estimate the probability of default. In the context of a put:

$$ \mathbb{P}[S_T < K ] = \Phi(-d_2) = \Phi(-\dfrac{\log{\dfrac{S_T}{K}} + (r-\dfrac{\sigma^2}{2})T}{\sigma \sqrt{T}}) $$

Under Moody's assumption, the firm has an option to default on its assets once it drops below its liability. Here, liability is the strike price, for which Moody's uses `D`, or "default point", to denote short term debt plus half of long term debt to represent liability. `DD` stands for `Distance-To-Default`, suggested by Merton. So the probability of default is:

$$ \mathbb{P}[Asset < D] = \Phi(-DD) = \Phi(-\dfrac{\log{\dfrac{Asset}{D}}}{AnnualVolatilityOfAssets})$$

Moody's then estimates the value and volatility of the assets (unobservable) based on the value and volatility of the market capitalization (observable).

However, since &Phi;(-DD) gave very poor estimate for the default probability, Moody's sets the `EDF`(Estimated Default Frequency) of a firm equal to the `average historical default rate` of firms with the same `Distance-To-Default`. An EDF uses DD to find historical analogs of current firms.


## Correlation
Merton assumes that the correlation &rho; between the latent variable Z's is equal to the asset return correlation r.

However, data suggests that correlation estimated from credit data is `less` than the correlation based on asset returns. Hence a credit portfolio model that uses asset correlation to estimate &rho; overstates credit risk.

<br />


<br />

# <span id="05">Foreign Exchange</span> <sup>[&#8634;](#nav)</sup>
# Theoretical Pricing
## FX Spot Contract
The `spot price` $S_t$ is the observable market price of $1$ unit of foeign currency. Let $\mathbb{F}$ denote foreign currency and $\mathbb{D}$ denote domestic currency:

$$ 1\mathbb{F} = S_t \mathbb{D} $$

A `FX spot contract` is an agreement where the buyer purchase $1$ units of foreign currency at a fixed rate $R$ at current time $t$.

$$ Buyer \;  \dfrac{\leftarrow 1\mathbb{F}}{R\mathbb{D} \rightarrow} \; Seller$$

The contract value to the buyer is:

$$ 1\mathbb{F} - R\mathbb{D} = (S_t - R)\mathbb{D} $$


## FX Forward Contract
Denote domestic interest rate = $r^{d}$. The price of domestic zero-coupon bond $P^d(\tau) = e^{-r^{d}\tau}$

A `FX forward contract` is an agreement where the buyer agree to purchase $1$ units of foreign currency at a fixed rate $R$ at future time $T$:

$$ Buyer \; \dfrac{\leftarrow \text{1}\mathbb{F}}{R\mathbb{D} \rightarrow} \; Seller$$

The time-$t$ value of a forward contract is:

$$\begin{align}
PV_t^{forward} &= PV_t (1\mathbb{F} - R\mathbb{D}) \\
&= P^{f} \mathbb{F} - P^{d} R\mathbb{D} \\
&= P^{f} S_t \mathbb{D} - P^{d} R\mathbb{D} \\
&= [S_t e^{-r^f(T - t)} - R e^{-r^{d}(T - t))}] \mathbb{D} \\
\end{align}$$

We set $PV_t^{forward}=0$ to calculate the `forward price` $F_t$ at time $t$. The equation is also called the `covered interest parity`, or CIP:

$$ F_t = S_t e^{(r^{d} - r^f)(T - t)} $$


### Non-Deliverable forward
`Non-deliverable` currency has restricted exchange by local regulations. CIP does not hold since covered interest arbitrage is not possible. For example:

Asia
* CNY: China Yuan
* TWD: New Taiwan Dollar
* KRW: South Korean Won
* INR: India Rupee
* PHP: Philippine Piso
* IDR: Indonesia Rupiah
* MYR: Malaysian Ringgit

Latin America:
* COP: Colombian Peso
* VEB: Venezuelan Bolívar
* BRL: Brazilian Real
* PEN: Peru Sol
* UYU: Uruguayan Peso
* CLP: Chilean Peso
* ARS: Argentine Peso


Europe, Middle East and Africa:
* EGP: Egyptian Pound
* KZT: Kazakhstani Tenge


Given CIP, we can calculate the `implied yield`, which is the foreign interest rate implied by the forward rate, domestic spot rate and domestic interest rate.

$$ r^f_{implied} = r^{d} - \dfrac{\log{F_t/S_t}}{T - t} $$

We know that the exponential function $e^x$ can be expressed as the sum of the Maclaurin series:

$$ e^x = \sum_{n = 1}^{\infty} \dfrac{x^n}{n!} = 1 + x + \dfrac{x^2}{2!} + \dfrac{x^3}{3!} ... $$

Applying this to the forward rate:

$$\begin{align}
F(t, T) &= S_t[1 + (r^{d} - r^f)(T - t) + O([(r^{d} - r^f)(T - t)]^2)] \\
&\approx S_t + S_t (r^{d} - r^f)(T - t)
\end{align}$$


## FX Swap Contract
A `FX swap contract` contains two FX forward contracts at time $T_1, T_2$ with opposite directions.

For example, a `buy/sell` swap contract:

$$ At\; t = T_1, Buyer \;  \dfrac{\leftarrow 1\mathbb{F}}{R_1\mathbb{D} \rightarrow} \; Seller \\
At\; t = T_2, Buyer \;  \dfrac{\leftarrow R_2\mathbb{D}}{1\mathbb{F} \rightarrow} \; Seller$$

The present value of the swap contract is the sum of the present value of the two sub-contracts:

$$\begin{align}
PV_t^{swap} &= PV_t^1 - PV_t^2 \\
&= (P^{f1}S_t - P^{d1}R_1)\mathbb{D} - (P^{f2}S_t - P^{d2}R_1)\mathbb{D} \\
&= [ S_t (e^{-r^{f1}(T_1 - t)} - e^{-r^{f2}(T_2 - t)}) - R_1e^{r^{d1}(T_1 - t)} + R_2e^{r^{d2}(T_2 - t)}]\mathbb{D} \\
\end{align}$$

Note that the value of a swap contract is fairly insensitive to spot rate changes, comparing to that of a forward contract.

$$\begin{align}
\dfrac{\partial PV^{swap}}{\partial S} &= [(e^{-r^{f1}(T_1 - t)} - e^{-r^{f2}(T_2 - t)})] \\
&\approx r^f (T_2 - T_1) \;\;[\text{assuming } r^{f1} \approx r^{f2}] \\\\
\dfrac{\partial PV^{forward}}{\partial S} &\approx 1 \\
\end{align}$$


## FX Option
A `FX option` conveys the right, but not the obligation, to exchange $1$ units of foreign currency for $K$ units of domestic currency, at a future date $T$.

For example, the buyer of a foreign currency call strike at $K$, have the right at maturity to buy $1$ unit of $\mathbb{F}$ at $K$ even if $S_T > K$.

This is equivalent to the the buyer of $K$ units of domestic currency put strike at $1/K$, which grants the buyer the right at maturity to sell $K$ unit of $\mathbb{D}$ at a rate of $1/K$, even if the exchange rate $1/S_T$ falls below $1/K$.

In formula:

$$ Call^{\mathbb{F}}(Strike = K\mathbb{D}) = KPut^{\mathbb{D}}(Strike = (1/K)\mathbb{F}) $$

Visualizing the transactions on a foreign currency call:

$$\begin{align}
At\;time\;t=0 &: Buyer \;  \xrightarrow{Price(Call^{\mathbb{F}})} \; Seller \\
At\;time\;t=T &: Buyer \;  \xleftarrow[max(\;0, (S_T - K)\mathbb{D}\;) ]{} \; Seller \\
\end{align}$$

Visualizing the transactions on a domestic currency put:

$$\begin{align}
At\;time\;t=0&: Buyer \;  \xrightarrow{KPrice(Put^{ \mathbb{D}})} \; Seller \\
At\;time\;t=T&: Buyer \;  \xleftarrow[K max(\;0, (1/K - 1/S_T)\mathbb{F}\;) ]{} \; Seller \\
\end{align}$$

FX options also satisfy `put-call parity`:

$$\begin{align}
Call - Put & = P^{d}[F_t - K] \\
&= S_te^{-r^{f}(T-t)} - Ke^{-r^{d}(T-t)} \\
\end{align}$$


### Garman-Kohlhagen
To evaluate the price of the option:

* Assumptions on the stochastic nature of S<sub>t</sub>
* Create a “risk-free” hedge portfolio, in order to find a governing PDE for the option value, which also leads to an equivalent risk-neutral probability measure
* Solve the PDE directly, with appropriate boundary conditions

We know that if a tradable asset $S_t$ follows the `geometric Brownian motion`:

$$ dS_t = rS_tdt + \sigma S_tdW^{\mathbb{P}}$$

Applying `Ito's formula` any value of a derivative contract $V(S_t, t)$:

$$dV(S_t, t) =  \dfrac{\partial V}{\partial t}dt + \dfrac{\partial V}{\partial S_t}dS_t + \dfrac{1}{2}\dfrac{\partial^2 V}{\partial S_t^2}(dS_t)^2$$

Setting the drift term to be zero as the derivative contract is tradeable, we can derive the `Black-Scholes` PDE equation characterize $V$ as such:

$$ rV = V_t + rS_tV_S + \dfrac{1}{2}\sigma^2S_t^2V_{SS} $$

However, since the foreign exchange spot rate $S_t$ is not tradable, we need to tweak the B-S formula. Let $B^d$ and $B^f$ denote a bank account in domestic and foreign currencies, where $dB^d = r^dB^d \;dt$ and $dB^f = r^fB^f \;dt$. Construct replicating portfolio and set the drift term to be $0$, the `Garman-Kohlhagen` PDE equation can be derived:

$$ r^dV = V_t + (r^d - r^f) S_tV_S + \dfrac{1}{2}\sigma^2S_t^2V_{SS} $$

Solving the PDF:

$$ Call^{G-K}_t = P^d [F_t\Phi(d_1) - K\Phi(d_2)] \\
where \; d_{1,2} = \dfrac{log\dfrac{F_t}{K} \pm \dfrac{1}{2}\sigma^2(T - t)}{\sigma \sqrt{T - t}}$$

Using the `Freynman-Kac` equation with additional derivation, we can conclude that $\exists \; \mathbb{Q}$ s.t. the `arbitrage-free` price of the contingent claim $V$ is unequivocally determined as the expected value of the discounted final payoff under $\mathbb{Q}$, and $S_t$ obeys the stochastic differential equation:

$$dS = (r^d - r^f)Sdt + \sigma SdW^{\mathbb{Q}}$$


# Practical Pricing
## FX Spot Contract
The `trade date` is when the terms of the transaction are agreed, and the `value date` is when transaction occurs, which is trade date$+2$ for most currency pairs.

The `spot rate quote` $EURUSD = 1.2$ means:
* $1\;EUR = 1.2\;USD$, i.e. higher the $EURUSD$, stronger the $EUR$.
* $EUR$ is the `base currency` and is set to 1 unit, whereas $USD$ is the `numeraire currency` which is used as the numeraire.

The `bid-offer spread` $EURUSD = 1.199 / 1.201$ means:
* The dealer is willing to buy $1\;EUR$ for $1.199\;USD$
* The dealer is willing to sell $1\;EUR$ for $1.201\;USD$

Equivalently:
* The highest price YOU can sell $1\;EUR$ is $1.199\;USD$
* The lowest price YOU can buy $1\;EUR$ is $1.201\;USD$


## FX Forward Contract
$$\begin{align}
\text{Forward Point} &= Forward \;\text{(outright)} - Spot \\
&= S_t (e^{(r^d - r^f)T}-1)
\end{align}$$

The forward point is commonly expressed in the unit `pip`, or point in percentage, that is worth $0.01\%$.

`Example 1` When selling a forward for foreign currency $\mathbb{F}$, the bid side spot rate plus bid side forward points shall be equal to the bid side outright forward rate.

A market-maker would construct the `short` $\mathbb{F}$ forward as follow. Note that borrowing $\mathbb{F}$ and lending $\mathbb{D}$ correspond to selling a forward and therefore the `bid-side` forward point.

Time | Transactions
--- | --- |
$t = 0$ | borrow $e^{-r^f_{offer}T}\mathbb{F}$ <br> execute a short $\mathbb{F}$ spot contract <br> lend $S_te^{-r^f_{offer}T}\mathbb{D}$
$t = T$ | receive $S_te^{(r^d_{bid}-r^f_{offer})T}\mathbb{D}$ <br> execute a long $\mathbb{F}$ spot contract <br> pay $1\mathbb{F}$

This is the same as selling an outright forward contract:

Time | Transactions
--- | --- |
$t = 0$ | N/A
$t = T$ | receive $F_t\mathbb{D}$ <br> pay $1\mathbb{F}$


## FX Swap Contract
A FX swap contract intends to adjust the timing of cash flows from $T_1$ to $T_2$ and alter the value date on an existing trade. The `near rate` should be consistent with the market forward rate for the near date, and the same goes for the `far rate`. The `swap point` is equal to:

$$\begin{align}
\text{Swap Point} &= \text{Far Rate} - \text{Near Rate} \\
&= S_te^{(r^d - r^f)(T_2-T_1)}
\end{align}$$

A `buy/sell` swap on $\mathbb{F}$ means that it buys a forward on $\mathbb{F}$ at $T_1$ and sells a forward on $mathbb{F}$ at $T_2$. This correspond to borrowing $\mathbb{F}$ and lending $\mathbb{D}$.

`Example 2` A short outright forward position on $\mathbb{F}$ can be thought of as a buy/sell swap on $\mathbb{F}$ with a spot transaction at the near date and $T_1=0$, similar to *Example 1*. Here $\tau = T_2 - T_1$:

Time | Transactions
--- | --- |
$t = T_1$ | borrow $e^{-r^f_{offer}\tau}\mathbb{F}$ <br> execute a short $\mathbb{F}$ forward contract: <br> $\;\;-\;\;$ pay $e^{-r^f_{offer}\tau}\mathbb{F}$ <br> $\;\;-\;\;$ receive $F_{T_1}e^{-r^f_{offer}\tau}\mathbb{D}$ <br> lend $F_{T_1}e^{-r^f_{offer}\tau}\mathbb{D}$
$t = T_2$ | receive $F_{T_1}e^{(r^d_{bid}-r^f_{offer})\tau}\mathbb{D}$ <br> execute a long $\mathbb{F}$ forward contract: <br> $\;\;-\;\;$ pay $F_{T_1}e^{(r^d_{bid}-r^f_{offer})\tau}\mathbb{D}$ <br> $\;\;-\;\;$ receive $(1/F_{T_2})F_{T_1}e^{(r^d_{bid}-r^f_{offer})\tau}\mathbb{F}$ <br> pay $1\mathbb{F}$

This is the same as a buy/sell swap:

Time | Transactions
--- | --- |
$t = T_1$ | recieve $e^{-r^f_{offer}\tau}\mathbb{F}$ <br> pay $F_{T_1}e^{-r^f_{offer}\tau}\mathbb{D}$
$t = T_2$ | receive $F_{T_2}\mathbb{D}$ <br> pay $1\mathbb{F}$


`Example 3` From a `market-maker` perspective:

Contract | Swap Point | T1 | T2
--- | --- | --- | ---
Buy/Sell | offer-side swap point | pay at bid-side points | sell at offer-side points
Sell/Buy | bid-side swap point | sell at bid-side$\ast$ points | pay at bid-side points

Note($\ast$): because a swap has less interest rate risk than an outright forward, the market-maker can easily construct a swap with bid-side points for both near and far dates.


`Example 4` Say the swap point is $-0.01$, then a party that buy/sell the foreign currency $\mathbb{F}$ is `paying` the swap point, because it is selling at a lower Far rate.

Conversely, a party that sell/buy $\mathbb{F}$ is `earning` the swap point.  


### Risk Characteristics
 Contract | Transactions | FX Risk | IR Spread Risk
 --- | --- | --- | ---
 Spot | 1 | Yes | No
 Forward (Outright) | 1 | Yes | Yes
 Swap | 1 | No | Yes


## FX Option
There are four ways to express an option price:


Price $\rightarrow$ | in $\mathbb{D}$ units | in $\mathbb{F}$ units
--- | --- | ---
Notional as $1\mathbb{F}$ | $P_{numccy}$ <br> $=\text{Garman-Kohlhagen}$ <br> $\rightarrow\mathbb{D}\text{ pips}$ | $P_{baseccy\%}$ <br> $=P_{numccy}/S_t$ <br> $\rightarrow\mathbb{F}\text{ %}$
Notional as $1\mathbb{D}$ | $P_{numccy\%}$ <br> $=P_{numccy}/K$ <br> $\rightarrow\mathbb{D}\text{ %}$| $P_{baseccy}$ <br> $=P_{numccy\%}/S_t$ <br> $\rightarrow\mathbb{F}\text{ pips}$


### Straddle
$$ \text{Straddle} = \text{ATM Call} + \text{ATM Put} $$

The meaning of $ATM$ can be different:
* $ATMS$: at the spot rate
* $ATMF$: at the forward rate (preferred by traders)
* $DNS$: delta-neutral


### Risk Reversal
$$ \text{Risk Reversal} = \text{25-Delta Call} - \text{25-Delta Put} $$

Where a $25$-delta option is an option with a delta of $\pm25\%$. Risk reversal can also denote the difference in `implied volatility`:

$$ \text{Risk Reversal} = \sigma_{\text{25-Delta Call}}- \sigma_{\text{25-Delta Put}} $$


### Butterfly
$$\begin{align}
\text{Butterfly} &= \text{25-Delta Call} + \text{25-Delta Put} - \text{Straddle} \\
&= \text{Strangle} - \text{Straddle}
\end{align}$$

Note that butterfly is vega ($\partial V/\partial \sigma$) neutral, e.e. the strangle notional is usually larger than the straddle notional to create equal and offestting vega . `BF` can also denote the difference in `implied volatility`:

$$ \text{BF} = Avg(\sigma_{\text{25-Delta Call}}, \;\sigma_{\text{25-Delta Put}})- \sigma_{Straddle} $$

Under the Black-Scholes framework, delta-netural strike ($K=Se^{\sigma^2/2}$) options have the highest vega $\mathcal{V}$:

$$\begin{align}
\mathcal{V} = \partial V/\partial \sigma &= Se^{-q\tau}\phi(d_1)\sqrt{\tau} \\
&= Ke^{-r\tau}\phi(d_2)\sqrt{\tau}
\end{align}$$

In addition, option gamma $\Gamma = \partial^2 V/\partial S^2 = \mathcal{V}/(S^2\sigma T)$

<br />


<br />

# <span id="06">C++</span> <sup>[&#8634;](#nav)</sup>
C++ is a `complied` （vs interpreted: python), `general-purpose` (vs domain-specific: HTML) programming language created by Danish programmer `Bjarne Stroustrup` as an extension to C.


# Basic
## Compiler
A compiler translate a high level language into a low level language and create an executable program.

1. Pre-processor: read preprocessing lines `#include "foo.hpp"`
2. Compiler: turn the above code it into assembly code (ASM).
    * ***front end*** create IR (intermediate representation) with SSA (static singale assignment). The runtime is $O(n)$.
    * ***middle end*** optimize IR. remove unnecessary operations, $O(n^2)$ or more.
    * ***back end*** produce ASM
3. Assembler: turn ASM into binary code
4. Linker: link all relevant headers, libraries together
5. Debugger: type checking
6. Object Copy: generate .exe (for windows), and .bin (for mac)

### G++
Compile with g++ at the command line:
```bash
$ g++ toto.cpp
$ g++ toto.cpp -E (show c pre-processor)
$ g++ toto.cpp --verbose (ask compile to give different steps)
```

Running the complied result:
```bash
$ /a.exe
```


## Header
The `C++ standard library` is a collection of classes and functions, represented by different headers. For example, include the `<iostream>` header to handle input and outputs and other non-standard headers using double quoto.
```cpp
#include <iostream>
#include "foo.h"
```


### Macro
```cpp
define N 4
std::cout << N + 2; // show 6
```

### Guards
In C++, function, class and variable can only be declared once. We use `guards` to make sure we do not duplicate declaration in multiple files.
```
#ifndef "foo.h"
#define "foo.h"
```



## Namespace
Some classes and functions are grouped under the same name, which divides the global scope into sub-scopes, each with its own namespaces.

Functions and classes in the C++ standard library are defined in the `std` namespace. For example, the `cin` (standard input), `cout` (standard output) and `end` (end line) objects.
```cpp
char c;
std::cin >> c;
std::cout << c;
std::endl;
```
Alternatively, we can use `using namespace std;`.


## Data Type
Every variable has to have a `type` in C++, and the type has to be declared and cannot be changed. There are fundamental types and user-defined types (classes)

***Characters*** In computer, each `bit` stores a binary (0/1) value. A `byte` is 8 bits.  The computer stores characters in a byte using the [ASCII](https://www.ascii-code.com) format.

***Numbers*** The computer stores numbers in binary format with bits. The `leftmost` bit is used to store the sign of a number. (See [twos-complement method](https://en.wikipedia.org/wiki/Two’s_complement)). Real values are stored using a `mantissa` and an exponent:

$$ Value = Mantissa \times 2^{Exponent} $$

Note that very few values can be exactly represented, and how close we can get depends on the number of bits available.

Type | Size (Bytes) | Value Range
--- | --- | ---
bool | 1 | true or false
char | 1 | -128 to 127
short | 2 | -32,768 to 32,767
int | 4 | -2,147,483,648 to 2,147,483,647
float | 4 | 3.4E +/- 38
double | 8 | 1.7E +/- 308

C++ is a `strongly typed` language, which means type errors needs to be resolved for all variables at `compile` time.


## Function
Every console application has to have a `main()` function, which takes no argument and returns an integer value by default.

A function that adds two numbers:
```cpp
#include <iostream>
using namespace std;

int Add(int a, int b)
{
  return a+b;
}

int main()
{
    int result = Add(2, 3);
    cout << " Result: " << result << endl;
}
```

`Overloading` allows 2 or more functions to have the same name, but they must have different input argument `types`.


### Function Object
Function object, or `functors`, are objects that behave like functions, are functions with state.

A regular function looks like this:
```cpp
int AddOne(int val)
{
    return val+1;
}
int result = AddOne(2)
```

A function object implementaion:
```cpp
class AddOne
{
public:
    int operator()(int& val)
    {
        return val+1;
    }
};

AddOne addone;
int val = 2;
int result = addone(val)
```


### Lambda
Lambdas is a new feature introduced in C++11, which is an inline function that can be used as a parameter or local object.
```cpp
[] (string s) // [] is the lambda introducer/capture clause
{
    cout << s << endl;
}
```

***Example 1***
```cpp
vector<int> v{1, 3, 2, 4, 6};
for_each(v.cbegin(), v.cend(),                  //range
         [](int elem) {cout << elem << endl;})  //lambda
```

***Example 2***
```cpp
vector<int> v{1, 3, 2, 4, 6};
transform(v.begin(), v.end(),
          v.begin(), [] (int elem) {return elem * elem});
```

***Example 3***
```cpp
vector<Person> ppl;
sort(ppl.begin(), ppl.end(),
     [](const Person& p1, const Person&p2)
     {
        if (p1.GetAge() < p2.GetAge()) return true;
        else return false;
     });
```


### Extern
The keyword extern means the function is declared in another file.
```cpp
extern int foo(int a);
int main() { return foo(100); }
```


### Inline Function
C++ provides `inline` funcitons such that the overhead of a small function can be reduced. When inline function is called the entire code of the function is inserted at the point of the inline function call.


## Typedef
Use `typedef` keyword to define a type alias.
```cpp
typedef double OptionPrice;
typedef double StockPrice;
typedef double Strike;
OptionPrice BSPrice(StockPrice S, Strike K)
```


## Operators
Standard operations:
```cpp
Arithmetic: +, -, *, /
Comparison: <, >, <=, >=
Negate: !
Equality, non Equality: ==, !=
Logical and, or, &&, ||
Assignment: =
Modulo: %
Increment, Decrement: i++, i--
Multiple Operations: i += 1, i -= 1, i *= 1, i /= 1
```

Note the difference between `i++` and `++i`
```cpp
i++; // return (old) i and increment i
++i; // increment i and return new i
```


## Const
Use the `const` keyword to define a constant value. The `compiler` will stop any attempt to alter the constant values.

Since C++ is a strongly typed language, it is preferred to use `const int N = 4`, instead of `#define N 4`, as the former defines a type.


## Reference
***Example 1*** A reference is an alias for a variable and cannot rebind to a different variable. We can change `val` by changing `ref`:
```cpp
int val = 10;
int& ref = val;
ref = 20; // this will change val to 20
```

***Example 2*** We can also bind a const reference to a const object. An error will be raised if attempt to change the value or the reference.
```cpp
const int val = 10;
const int& ref = val;
val = 20; // error
ref = 20; // error
```

***Example 3*** We can also bind a const reference to a non-const object, thereafter we can NOT change the object using the reference.
```cpp
int val = 10;
const int& ref = val;
val = 20; // ok
ref = 20; // error
```

<br />

***Pass By Value*** In a function, we can pass an argument by either `value` or `reference`. When passing by `value`, the variable `x` will NOT be changed. In this case, we waste time to both create a copy inside the function and memory to store the copy
```cpp
void DoubleValue(int number)
{
    number = number * 2;
}

int main()
{
    int x = 5;
    DoubleValue(x);
    cout<<"x = "<<x<<endl;
}
```
```cpp
x = 5
```

***Pass By Reference*** When passing by `reference` (by adding `&` in the function argument parameter), the variable `x` WILL be changed.
```cpp
void DoubleValue(int& number)
{
    number = number * 2;
}

int main()
{
    int x = 5;
    DoubleValue(x);
    cout<<"x = "<<x<<endl;
}
```
```cpp
x = 10
```

***Pass By Const Reference*** We add const when we do not want the specific function argument to be tempered when passed by reference. In this example, there will be a compiler error as we are trying to change the const reference `number` in the function.
```cpp
void DoubleValue(const int& number)
{
    number = number * 2; // error, cannot change const ref "number"
}

int main()
{
    int x = 5;
    DoubleValue(x);
    cout<<"x = "<<x<<endl;
}
```


## Pointer
In computer memory, each stored values has an address associated with it. We use a `pointer` object to store address of another object and access it indirectly.

There are two pointer operator:
1. `&`: `address of` operator, used to get the address of an object
2. `*`: `de-reference` operator, used to access the object

***Example 1***
```cpp
int* ptr = nullptr; // initiate an empty pointer
int* ptr = &val; // initiate ptr with the address of val
*ptr = 20; // change val using the ptr pointer
```

***Example 2***  If the object is const, a pointer cannot be used to change it.
```cpp
const int val = 10;
const int* ptr = &val;
*ptr = 20; // error
```

***Example 3***  You can have a pointer that itself is const
```cpp
int val = 10;
int* const ptr = &val;
*ptr = 20; // ok

int val2 = 20;
ptr = &val2 // error, as the pointer is const
```


## Casting
C++ allows `implicit` and `explicit` conversions of types.
```cpp
short a = 1;
int b;
b = a; // implicit conversion
b = (int) a; // explicit conversion
```

However, the traditional explicit type-casting allows conversions between any types, and leads to run-time error. To control these conversions, we introduce four specific casting operators:

* `dynamic_cast<new_type>( )`: used only with pointers (and/or references to objects); can cast a `derived` class to its `base` class; `base-to-derived` conversions are allowed only with `polymorphic` base class

```cpp
class Base {virtual void foo() {} };
class Derived : public Base { };

int main() {

    Derived* derived_ptr;
    Base* base_ptr = dynamic_cast<Base*> (derived_ptr);

    Base* base_ptr_2 = new Derived;
    Derived* derived_ptr_2 = dynamic_cast<Derived*> (base_ptr_2);
    // ok, base class polymorphic

    Base* base_ptr_3 = new Base;
    Derived* derived_ptr_3 = dynamic_cast<Derived*> (base_ptr_3);
    // will not work, derived_ptr_3 will be assigned a nullptr

    std::cout << "derived_ptr_2: " << derived_ptr_2 << std::endl;
    std::cout << "derived_ptr_3: " <<  derived_ptr_3 << std::endl;
    return 0;
}
```
```cpp
derived_ptr_2: 0x7fa5cec00630
derived_ptr_3: 0x0
```

<br />

* `static_cast < new_type>( )`: used only with pointers (and/or references to objects); can cast `base-to-derived` or `derived-to-base`, but no safety check at run-time;

```cpp
Base* base_ptr_3 = new Base;
Derived* derived_ptr_3 = static_cast<Derived*> (base_ptr_3);
// not nullptr this time, but lead to error when de-referencing derived_ptr_3
```
```cpp                                                                                                                                  
derived_ptr_3: 0x7fc3d7400690
```

<br />

* `reinterpret_cast <new_type>( )`: convert pointer to another unrelated class; often lead to unsafe de-referencing

```cpp
class A {};
class B {};

A* a = new A;
B* b = reinterpret_cast<B*> (a);
```

<br />

* `const_cast <new_type>( )`: remove/set the constant-ness of an object





## Array (C-Style)
An array is a fixed collection of similar kinds of items that are stored in a contiguous block in memory. We define the size of the array at creation, and the array index starts a 0 in C++.
```cpp
int a[10];
int a[] {1, 2, 3} // uniform initializer syntax
```

The address of the array is the same as the address of the first element of the array. Therefore, we can access an array using pointer increment - very efficient.
```cpp
int a[10];
int* ptr = &a[0]; // the same as int* ptr = a
int a0 = a[0]; // the same as int a0 = *ptr
int a3 = a[3]; // the same as int a3 = *(ptr+3) or *(a+3)
```


## Dynamic Allocation
`Dynamic memory allocation` is necessary when you do NOT know the size of the array at compile time. We use a `new` keyword paired with a `delete` keyword.
```cpp
int* a = new int[10];
delete[] = a; // correct. this tells the CPU that it needs to clean up multiple variables instead of a single variable
delete a; // incorrect. using this version will lead to a memory leak.
```

Dynamic allocate a $4\times4$ matrix with cast.
```cpp
#include <iostream>
void func(double** a) {
    * a = new double[16];
}


int main() {
    int (* a)[4];
    func( (double**)&a );

    for (int i=0; i<4; i++) {
        for (int j=0; j<4; j++) {
            a[i][j] = 1;
        }
    }

    for (int i=0; i<4; i++) {
        for (int j=0; j<4; j++) {
            std::cout << a[i][j] << " " ;
        }
        std::cout << std::endl;
    }
}
```
```
1 1 1 1
1 1 1 1
1 1 1 1
1 1 1 1
````


## Library
A C++ `library` is a package of reusable code typically with these two components:
* header file
* precompiled binary containing the machine code for functionality implemntation

There are two types of c++ libraries: `static` and `dynamic` libraries.
* a `static` library has a `.a` (`.lib` on Windows) extension and the library codes are complied as part of the executable - so that user only need to distribute the executable for other users to run the file with a static library.
* a `dynamic` library has a `.so` (`.dll` on Windows) extension and is loaded at run times. It saves space as many program can share a copy of dynamic library code, and it can be upgraded to new versions without replacing all the executables using it.



# Condition
## If/Else
```cpp
if (condition_1)
{
   statement1;
}
else if (condition_2)
{
  statement2;
}
else
{
  statement2;
}
```


## Switch
A switch statement tests an integral or enum value against a set of constants. we can NOT use a string in the switch statement.
```cpp
int main()
{
    int value = 0;
    cin >> value;
    switch(value)
    {
        case 0:
            cout << "value is zero";
            break; // if remove this break, it will also show case 1 even if value is 0
        case 1:
            cout << "value is one";
            break;
        default:
            cout << "value is not 0 or 1";
    }
}
```


## While / Do While / For Loop
While loop:
```cpp
int n = 0;
while (n < 10)
{
    cout << " n: " << n << endl;
    n = n + 1;
}
```
Do while loop:
```cpp

do {
    cout << "Enter number (0 to end): ";
    cin >> n;
    cout << "You entered: " << n << "\n";
 } while (n != 0);
```
For loop:
```cpp
for (unsigned int n = 0; n < 10; ++n)
{
    cout << "n: " << n << endl;
}
```
For loop with two variables:
```cpp
for (unsigned int i = 0, j = 0; i < 10 && j < 10; ++i, j+=2)
{
    cout << "i:" << i << ", j:" << j << endl;
}
```


## Enum
The `enum` (enumerated) type is used to define collections of named integar constants.
```cpp
enum CurrencyType {USD, EUR, GBP};
cout << USD << " " << EUR << " " << GBP;
0 1 2

enum CurrencyType {USD, EUR=10, GBP};
cout << USD << " " << EUR << " " << GBP;
0 10 11
```


# Class
A `class` achieve data `abstraction` and `encapsulation`.
* abstraction refers to the separation of interface and implementation
* encapsulation refers to combining data and functions so that data is only accessible through functions.


## Member Variable & Function
Define a customer class with member variable and function.
```cpp
class Customer
{
public:
    Customer(); // default constructor
    Customer(string name, string address);
    ~Customer(); // destructor, to free up resources

    string GetName();
    string GetAddress();
    void SetAddress(string address);

private:
    string name_;
    string address_;
};
```

Instantiate Customer class instances to represent different customer.
```cpp
Customer c1("Joe", "Hyde Park");
Customer c2("Jim", "Chicago");
Customer c3("John", "New York");

// Use `.` to access member function.
c1.GetName()
c2.SetAddress("Beijing")
```

## Protection Level
There are three protection levels to keep class data member internal to the class.
1. ***public*** accessible to all.
2. ***protected*** accessible in the class that defines them and in classes that `inherit` from that class.
3. ***private*** only accessible within the class defining them.


## Constructor / Destructor
A `constructor` is a special member functions used to initialize the data members when an object is created. This is an example to use `initializer list` to create more efficient constructors
```cpp
Customer::Customer()
    : name_(""),
    address_("")
{
    // name_ = "";
    // address_ = "";
}

Customer::Customer(string name, string address)
    : name_(name),
    address_(address)
{}

Customer::~Customer()
{}
```


## Free-Store
There are several ways to create objects on a computer:
* ***Automatic/Stack*** `int a;`

* ***Dynamic Allocated***
    * ***Free Store*** `int* ptr = new a[10];`
    * ***Heap*** allocated/freed by `malloc/free`


Summarized in a table from [geeksforgeeks](https://www.geeksforgeeks.org/stack-vs-heap-memory-allocation/)

Parameter | Stack | Heap
--- | --- | ---
Basic | Memory is allocated in a contiguous block | Memory is allocated in any random order
Allocated and de-allocation | Automatic by compiler instructions | Manual by programmer
Cost | Less | More
Access time | Faster | Slower
Main issue | Shortage of memory | Memory leak/fragmentation

We use `->` to access free-store object's member functions:
```cpp
Customer* c = new Customer("Joe", "Chicago");
c->GetName()
c->SetAddress("New York")
```


## Const Member Functions
A `const object` can only invoke `const member function` on the class. A const member function is not allowed to modify any of the data members on the object on which it is invoked. However, if a data member is marked `mutable`, it then can be modified inside a const member function.
```cpp
const Customer c1("Joe", "Hyde Park");
cout << c1.GetName(); // ok if GetName() is a const member function.
```


## Static Member
We use `static` keyword to associate a member with the class, as oppose to class instances. A static data member can NOT be accessed directly using a non-static member function.

Static member variables can NOT be initialized through the class constructor, rather, they are initialized once outside the class body. However, a const static member variable can be initialized within the class body.
```cpp
class Counter
{
public:
    Counter();
    static int GetCount();
    static void Increment();
private:
    static int count_; // non-const static need to be initialized outside
    const static int count_2_ = 0; // const static can be initialized within
};

int Counter::count_ = 0;

Counter c;
c.Increment(); // or Counter::Increment()
```


## This
Every non-static member function has access to a `this` pointer, which is initialized with the address of the object when the member function is invoked.
```cpp
double Currency::GetExchangeRate()
{
   return exchangeRate_;
   return this->exchangeRate_; // equivalent
   return (*this).exchangeRate_; // equivalent
}
```


## Copy Constructor
We use the copy constructor to construct an object from another already constructed object of the same type.
```cpp
class Customer
{
    Customer(const Customer& other);
};

Customer::Customer(const Customer& other)
    : name_(other.name_)
    address_(other.address_)
{}

Customer c2(c1);
```


## Assignment Operator
We use the assignment operator to assign an object of the same type.
```cpp
class Customer
{
    Customer& operator=(const Customer& other);
};

Customer& Customer::operator=(const Customer& other)
{
   if (this != &other)  //checking for self assignment
   {
       name_    =  other.name_;
       address_ =  other.address_;
   }
   //return the object on which the function was invoked
   return (*this);
}
```


## Shallow / Deep Copy
The default copy constructor and assignment operator provides `shallow copy`, which copies each member of the class individually. For pointer member, the shallow copying copies the address of the pointer, resulting in both members pointing to the same object on the free store.

A `deep copy`, however, creates a new object on the free store and copy the contents of the object the original pointer is pointing to.

***Deep Copy*** copy constructor
```cpp
Customer::Customer(const Customer& other)
    :name_(other.name_),
     address_(other.address_),
     account_(new Account(other.account_->GetAccountNumber(),
              other.account_->GetAccountBalance()))
{}
```

***Deep Copy*** assignment operator
```cpp
Customer& Customer::operator=(const Customer& other)
{
    if (this != &other)
    {
       name_ = other.name_;
       address_ = other.address_;
       delete account_;
       account_= new Account(other.account_->GetAccountNumber(),
                           other.account_->GetAccountBalance());
    }
    return (*this);
}
```


## The Rule of 3
There are 3 operations that control the copies of an object: copy constructor, assignment operator, and destructor. If you define one of them, you will most likely need to define the other two as well.


## Singleten Class
The `Singleton` design pattern makes sure only one instance of an object of a given type is instantiated in a program, and provides a global point of access to it
1. change the access level of the constructor to private
2. add new public member function `Instance()` to create the object
3. use static member variable to hold the object

```cpp
class CurrencyFactory
{
public:
   static CurrencyFactory* Instance();
   Currency CreateCurrency(int currencyType);

private:
   CurrencyFactory();
   static CurrencyFactory* instance_;
};
```
```cpp
CurrencyFactory* CurrencyFactory::Instance()
{
    if (!instance_)
        instance_ = new CurrencyFactory;
    return instance_; // no more than one CurrencyFactory object.
}

Currency CurrencyFactory::CreateCurrency(int currencyType)
{
    switch(currencyType)
    {
      case EUR:
         return Currency("EUR", 0.7901);
      case GBP:
         return Currency("GBP", 0.6201);
      case CAD:
         return Currency("CAD", 1.1150);
      case AUD:
         return Currency("AUD", 1.1378);
      default:
         return Currency("USD", 1.0);
    }
}
```
```cpp
#include "CurrencyFactory.h"
int main()
{
    cout << "Enter amount in USD:";
    double amount;
    cin >> amount;

    cout << "Enter currency to convert to (ECU/GBP/CHF/JPY): ";
    string symbol;
    cin >> symbol;

    double convertedAmount = 0.0;
    Currency currency = CurrencyFactory::Instance()->CreateCurrency(symbol);
    cout << currency.ConvertFromUSD(amount) << endl;
}
```


## Inheritance
Classes related by `inheritance` form a hierachy consisting of base and derived classes. The `derived` class inherit some members from the base class subject to protection level restrictions, and may extend/override implementation of member functions in the base class.
```cpp
class Person
{
protected:
    string name_;
    string address_;
};
class Student : public Person
{
    string school_;
};
```



## Virtual
Different derived classes may inplement member functions from the base class differently. The base class uses `virtual` keyword to indicate a member function that may be specialized by derived classes.
```cpp
class Base
{
public:
    virtual void Method1();
    virtual void Method2();
    void Method3();
};
class Derived : public Base
{
    void Method1(); // specializes Method1()
    // uses default implementation of Method2()
    // can NOT specialize Method3()
};
```

## Abstract Class
The base class `has to` either provide a default implementation for that function or declare it `pure virtual`. If a class has one or more pure virtual function, it is called an `abstract class` or `interface`. An abstract class cannot be instantiated.
```cpp
class Base
{
public:
    virtual void Method1() = 0;
};
class Derived : public Base
{
    // this derived is also an abstract
};
```


## Virtual Destructor
When we delete a derived class we should execute both the derived class destructor and the base class destructor. A `virtual base class destructor` is needed to make sure the destructors are called properly when a derived class object is `deleted through a pointer to a base class`.

If we delete a derived class object through a pointer to a base class when the base class destructor is non-virtual, the result is `undefined`.


## Polymorphism
The types related by inheritance are known as `polymorphic`. types. We can use polymorphic types interchangeably.

We can use a `pointer` or a `reference` to a base class object to point to an object of a derived class – this is known as the `Liskov Substitution Principle` (LSP). This allows us to write code without needing to know the dynamic type of an object

```cpp
BankAccount* acc1 = new Savings();
acc1->ApplyInterest(); // ApplyInterest() on the Savings object

BankAccount* acc2 = new Checking();
acc2->ApplyInterest(); // ApplyInterest() on the Checking object
```

We can write one function which applies to all account types.
```cpp
void UpdateAccount(BankAccount* acc)
{
    acc->ApplyBankingFees();
    acc->ApplyInterest();
}
```
```cpp
void UpdateAccount(BankAccount& acc)
{
    acc.ApplyBankingFees();
    acc.ApplyInterest();
}
```


# Standard Template Library (STL)
## Sequential Container
### std::array
The STL array class from offers a more efficient and reliable alternative for C-style arrays, where size is known and we do not have to pass size of array as separate parameter.
```cpp
#include <array>
array <int> a1 = {1, 2, 3};

a1.front();
a1.back();
a1.size();
a1.at(1);
get<1>(a1);
```


### std::vector
Vectors are the stored contiguously same as *dynamic arrays* with the ability to resize itself automatically when an element is inserted or deleted. Vector size is double whenever half is reached.
```cpp
#include <vector>
vector<int> v1;

v1.begin();
v1.end();
v1.size();

v1.push_back(); // pushes the elements into a vector from the back
v1.pop_back(); // removes the elements from a vector from the back.

v1.insert(i); // inserts new elements before the element at the specified position
v1.assign(i); // assigns new value to the vector elements by replacing old ones
v1.erase(i); // removes elements from a container from the specified position or range

```


### std::list
Different from arrays and vectors, A ***list*** is  a sequential container that allows non-contiguous memory allocation.
```cpp
#include <list>
list<int> l1;
for (int i = 0; i < 10; i++) {
    l1.front(); // returns the value of the first element
    l1.back(); // returns the value of the last element

    l1.push_front(i); // adds a new element ‘i’ at the beginning of the list
    l1.push_back(i); // adds a new element ‘i’ at the back of the list

    l1.pop_front(); // removes the first element and reduces list size by 1
    l1.pop_back(); // removes the last element and reduces list size by 1

    l1.begin(); // returns an iterator pointing to the first element of the list
    l1.end(); // returns an iterator pointing to the last element of the list    
}
```


### std::string
The STL string class stores the characters as a sequence of bytes, allowing access to single byte character. Any string is terminated by a `\0`, so the string `foo` actually stores four characters.


### size()
The use `sizeof()` to return the size of an array in bytes. Use `.size()` member function to return the number of elements in a STL container.  
```cpp
#include <iostream>
#include <vector>

using namespace std;

int main() {
    int a[5] {1, 2, 3, 4, 5};
    cout << "The size of a: " << sizeof(a) << " bytes" << endl;

    vector<int> b {1, 2, 3, 4, 5};
    cout << "The size of b: " << sizeof(b) << " bytes" << endl;
    cout << "The size of b: " << b.size() << " elements" << endl;

}
```
```cpp
The size of a: 20 bytes
The size of b: 24 bytes
The size of b: 5 elements
```


## Associative Container
### std::set
Sets are an associative container where each element is unique. The value of the element cannot be modified once it is added to the set.
```cpp
#include <set>
set<int> s1;
for (int i = 0; i < 10; i++) {
    s1.begin();
    s1.end();
    s1.size();

    s1.insert(i);
    s1.erase(i);
    s1.find(i);
}
```


### std::map
A `std::map` sorts its elements by the keys.




## Algorithm
The STL provides implementations of some widely used algorithms.
* <***algorithms***> [header](https://docs.microsoft.com/en-us/cpp/standard-library/algorithm?view=vs-2019): sorting, searching, copying, modifying elements
* <***numeric***> [header](https://www.cplusplus.com/reference/numeric/): numeric operation


### Sort
```cpp
int main()
{
    vector<int> values{10, 1, 22, 12, 2, 7};
    //sort takes a range
    sort(values.begin(), values.end());
}
```

### Binary Search
```cpp
int main()
{
    vector<int> values{10, 1, 22, 12, 2, 7};
    //binary_search takes a range and a value
    bool found = binary_search(values.begin(), values.end(), 12);
}
```

### Copy
```cpp
int main()
{
    vector<int> values1{ 10, 1, 22, 12, 2, 7 };
    //destination
    vector <int> values2;
    copy(values1.begin(), values1.end(),  //input range
        back_inserter(values2));         //output iterator
}
```

### Replace
```cpp
int main()
{
    vector<int> values{ 10, 1, 22, 12, 2, 7 };
    replace(values.begin(), values.end(),  //range
            1,                             //old value
            111);                          //new value
}
```

### Numeric
```cpp
int main()
{
    vector<int> v2{ 5, 4, 3, 2, 1 };
    vector<int> v2{ 1, 2, 3, 4, 5 };
    int r1 = accumulate(v1.begin(), v1.end(), 0);  //range

    int r2 = inner_product(v1.begin(), v1.end(),
                           v2.begin(), 0);
}
```

### Complexity Comparison

![complexity.png](06_c_plus_plus/cpp-review-complexity.png)


## Smart Pointer
### std::unique_ptr
A `unique pointer` takes unique ownership in its pointed `object`. The unique pointer delete the object they managed either when the unique pointer is destroyed or when the object's value changes.

```cpp
#include <memory>

std::unique_ptr<Option> sp(new Option());
// initates a smart pointer (or through reset: sp.resert(Option()).)

std::unique_ptr<Option> sp2(sp);
// error: does not allow two reference (sp, sp2) to the same object (new Option());

std::unique_ptr<Option> sp2(std::move(sp));
// now sp is destroyed and sp2 takes ownership of the Option object

sp2->getPrice();
// smart pointer can be used as regular pointer
```


### std::shared_ptr
The `shared pointer` counts the reference to its pointed object and can store and pass a reference beyond the scope of a function. In OOP, the share pointer is used to store a pointer as a member variable and can be used to reference value outside the scope of the class.

```cpp
std::share_ptr<Option> sp2;
{
    std::share_ptr<Option> sp(new Option());
    sp2=sp;
}
sp2->getPrice();
// the Option object is not deleted after local scope ends
```

Creating a vector of shared_ptr:
```cpp
#include <vector>
std::vector<std::shared_ptr<Option>> option_list;
for (int i=0; i< 10; i++) {
    option_list.push_back(std::shared_ptr<Option>(new Option(i)));
}
```


### std::weak_ptr
A `weak_ptr` works the same as `shared pointer`, but will not increment the reference count.
```cpp
std::weak_ptr<Option> sp2;
{
    std::share_ptr<Option> sp(new Option());
    sp2=sp;
}
sp2->getPrice(); // error! the Option object does not exist beyond scope.
```


# Parallel Processing
## Threading
A `thread` is a small sequence of programmed instruction and is usually a component of a `process`. `Multi-threading` can exist within one process, executing `concurrently` and share resources such as memory, while processes do not share their resources.

The `std::thread` class in c++ supports multi-threading, and can be initiated to represent a single thread. We need to pass a callable object (function pointer, function, or lambda) to the constructor of the std::thread class. We use the `std::thread.join()` method to wait for the copmletion of a thread.

Here we initiate two threads. Both threads share memory and attempt to modify the `balance` variable at the same time which lead to concurrency issue.
```cpp
#include <iostream>
#include <thread>

using namespace std;

int main() {

    int balance = 0;

    // t1 starts
    thread t1([&balance] {for (int i=0; i<1000000; i++) {balance++;}});

    // t2 starts
    thread t2([&balance] {for (int i=0; i<1000000; i++) {balance--;}});

    t1.join(); // the main() waits here until t1 completes
    t2.join(); // the main() waits here until t2 completes

    cout << balance << endl;
    cout << "END OF CODE" << endl;
}
```
```cpp
153258
END OF CODE
```

We introduce the an `mutex`, or mutual exclusive, object, which contains a unique id for the resources allocated to the program. A thread can `lock` the resource by a `std::mutex.lock()` method, which prevent other thread from sharing the resource until the mutex becomes unlocked.

```cpp
#include <iostream>
#include <thread>
#include <mutex>

using namespace std;

int main() {

    int balance = 0;
    mutex m;

    // t1 starts
    thread t1([&balance, &m] {for (int i=0; i<1000000; i++) {
        m.lock();
        balance++;
        m.unlock();
    }});

    // t2 starts
    thread t2([&balance, &m] {for (int i=0; i<1000000; i++) {
        m.lock();
        balance--;
        m.unlock();
    }});

    t1.join(); // the main() waits here until t1 completes
    t2.join(); // the main() waits here until t2 completes

    cout << balance << endl;
    cout << "END OF CODE" << endl;
}
```
```cpp
0
END OF CODE
```

## Condition Variable
A `condition variable` is an object that can block the calling thread until notified to resume. It uses a `unique_lock` (over a `mutex`) to lock the thread when one of its `wait` functions is called.

```cpp
#include <iostream>
#include <mutex>
#include <thread>
#include <vector>

using namespace std;

mutex m;
condition_variable cv;
vector<int> v;

bool ready = false;
bool processed = false;

void make_vector() {

    unique_lock<std::mutex> lk(m); // own the mutex
    cv.wait(lk, []{return ready;}); // wait until main() sends data

    for (int k = 0; k < 10; ++k) {
        v.push_back(k);
    }

    processed = true;
    lk.unlock(); // manual unlocking is done before notifying
    cv.notify_one();
    // unblocks one of the threads currently waiting for this condition
    // if no threads are waiting, the function does nothing
    // if more than one threads are waiting, it is unspecified which will be selected
}

int main() {
    thread t(make_vector);

    ready = false;
    processed = false;
    {
        cout << "main() signals ready for processing\n";
        ready = true;
    }
    cv.notify_one();

    {
        unique_lock<std::mutex> lk(m); // own the mutex
        cv.wait(lk, []{return processed;}); // wait for cv.notify_one
        cout << "back to main(), vector is processed\n";
    }

    for (auto i : v)
    {
        cout << i << " ";
    }

    t.join();
}
```
```cpp
main() signals ready for processing
back to main(), vector is processed
0 1 2 3 4 5 6 7 8 9
```
