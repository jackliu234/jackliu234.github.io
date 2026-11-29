---
title: "Bitcoin Quant Strategies"
date: 2019-07-20
---

# <span id="nav">Navigation</span>
[01. Classification Methods](#01)
[02. Momentum Trading](#02)
[03. Perpetual Swap Funding](#03)


<br />

# <span id="01">Classification Methods</span> <sup>[&#8634;](#nav)</sup>
In this research I looked at intraday Bitcoin trading based on price and volume information using classification models.

<table>
  <thead>
    <tr style="text-align: center;">
      <th></th>
      <th>Strategy</th>
      <th>Precision</th>
      <th>P&amp;L</th>
      <th>Sharpe Ratio</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>10</th>
      <td>MLP Classifier</td>
      <td>0.55</td>
      <td>2.06</td>
      <td>1.79</td>
    </tr>
    <tr>
      <th>3</th>
      <td>KNN</td>
      <td>0.50</td>
      <td>1.95</td>
      <td>1.85</td>
    </tr>
    <tr>
      <th>0</th>
      <td>Baseline</td>
      <td>0.00</td>
      <td>1.69</td>
      <td>1.14</td>
    </tr>
    <tr>
      <th>4</th>
      <td>Decision Tree</td>
      <td>0.49</td>
      <td>1.61</td>
      <td>1.84</td>
    </tr>
    <tr>
      <th>5</th>
      <td>Random Forest</td>
      <td>0.53</td>
      <td>1.55</td>
      <td>1.16</td>
    </tr>
    <tr>
      <th>8</th>
      <td>XGBoost</td>
      <td>0.52</td>
      <td>1.33</td>
      <td>0.86</td>
    </tr>
    <tr>
      <th>9</th>
      <td>SVC</td>
      <td>0.47</td>
      <td>1.31</td>
      <td>0.73</td>
    </tr>
    <tr>
      <th>1</th>
      <td>Logistic Regression</td>
      <td>0.47</td>
      <td>1.14</td>
      <td>0.47</td>
    </tr>
    <tr>
      <th>7</th>
      <td>Gradient Boost</td>
      <td>0.48</td>
      <td>1.06</td>
      <td>0.33</td>
    </tr>
    <tr>
      <th>6</th>
      <td>AdaBoost</td>
      <td>0.50</td>
      <td>0.86</td>
      <td>-0.09</td>
    </tr>
    <tr>
      <th>2</th>
      <td>Linear Discriminant Analysis</td>
      <td>0.47</td>
      <td>0.85</td>
      <td>-0.17</td>
    </tr>
  </tbody>
</table>



# Packages


```python
import warnings
import itertools
import numpy as np
import pandas as pd
from sklearn import tree
from sklearn.svm import SVC
import matplotlib.pyplot as plt
from xgboost import XGBClassifier
import matplotlib.ticker as ticker
from sklearn.decomposition import PCA
from imblearn.over_sampling import SMOTE
from sklearn.metrics import confusion_matrix
from multiprocessing import set_start_method
from sklearn.tree import DecisionTreeClassifier
from IPython.display import display, HTML, Image
from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.neighbors import KNeighborsClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import KFold, GridSearchCV
from pandas.plotting import register_matplotlib_converters
from sklearn.discriminant_analysis import LinearDiscriminantAnalysis
from sklearn.ensemble import RandomForestClassifier, AdaBoostClassifier, GradientBoostingClassifier

register_matplotlib_converters()
warnings.filterwarnings("ignore")
```


```python
plt.rcParams['font.family'] = "serif"
plt.rcParams['font.serif'] = "DejaVu Serif"
plt.rcParams['figure.figsize'] = (12, 6)
plt.rcParams['figure.dpi'] = 100
plt.rcParams['lines.linewidth'] = 0.75
pd.set_option('max_row', 10)
```

# Function

This is a customized function used to plot confusion matrix in python.


```python
def disp(df, max_rows=10):
    return display(HTML(df.to_html(max_rows=max_rows, header=True).replace('<table border="1" class="dataframe">','<table>')))
```

# Data Exploration

I got the preliminary bitcoin data from [bitcoincharts](https://api.bitcoincharts.com/v1/csv/). Data include price and volume information recorded by Bitstamp and split by seconds. This provide great granularity that can be grouped into any desirable levels later on.


```python
data = pd.read_csv('bitstampUSD.csv', header=None, names=['time', 'price', 'volume'])
data['time'] = pd.to_datetime(data['time'], unit='s')
data.set_index('time', inplace=True)
```

Get 3-month treasury bill price.


```python
url = 'https://fred.stlouisfed.org/graph/fredgraph.csv?id=DTB3'
tr  = pd.read_csv(url, index_col=0, parse_dates=True)
```

We first resample our data by hour. Since most Bitcoin exchanges nowadays have transaction fees, which renders retail trading at a high frequency level unattainable. Therefore I leave out the second and minute level data and combine them into hours. Note that I average the price while summing the volume within an hour.

A 2 year data window from 2017 to 2019 is used, as this is when Bitcoin and other crypto has come into the attention of the larger public, and mostly importantly, started to be heavily traded. Therefore the training set will be more representative of any future trading environment. The plot below illustrates the total dollar amount traded per hours over time.


```python
df0 = data.resample('H').agg({'price': np.mean, 'volume': np.sum}).fillna(method='ffill')
plt.plot(df0.volume * df0.price, c='black')
plt.title('Bitcoin Dollar Volume in Dollar Term')
plt.show()
```


![png](method-1/output_14_0.png)



```python
df1  = data.loc['2017-07-01':'2019-06-30'].resample('H').agg({'price': np.mean,
                                                            'volume': np.sum}).fillna(method='ffill')
df2 = tr.loc['2017-07-01':'2019-06-30']
df = df1.join(df2).replace('.', np.NaN).fillna(method='ffill').fillna(method='bfill').rename({'DTB3': 'tr'}, axis=1)
df.tr = df.tr.astype(float)/100
disp(df)
```


<table>
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>price</th>
      <th>volume</th>
      <th>tr</th>
    </tr>
    <tr>
      <th>time</th>
      <th></th>
      <th></th>
      <th></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>2017-07-01 00:00:00</th>
      <td>2473.427264</td>
      <td>200.793669</td>
      <td>0.0104</td>
    </tr>
    <tr>
      <th>2017-07-01 01:00:00</th>
      <td>2463.946180</td>
      <td>228.853771</td>
      <td>0.0104</td>
    </tr>
    <tr>
      <th>2017-07-01 02:00:00</th>
      <td>2441.314976</td>
      <td>475.068038</td>
      <td>0.0104</td>
    </tr>
    <tr>
      <th>2017-07-01 03:00:00</th>
      <td>2449.063866</td>
      <td>177.876034</td>
      <td>0.0104</td>
    </tr>
    <tr>
      <th>2017-07-01 04:00:00</th>
      <td>2453.192311</td>
      <td>120.916328</td>
      <td>0.0104</td>
    </tr>
    <tr>
      <th>...</th>
      <td>...</td>
      <td>...</td>
      <td>...</td>
    </tr>
    <tr>
      <th>2019-06-30 19:00:00</th>
      <td>11173.875377</td>
      <td>389.958860</td>
      <td>0.0208</td>
    </tr>
    <tr>
      <th>2019-06-30 20:00:00</th>
      <td>11276.492157</td>
      <td>372.471619</td>
      <td>0.0208</td>
    </tr>
    <tr>
      <th>2019-06-30 21:00:00</th>
      <td>11340.807808</td>
      <td>295.522323</td>
      <td>0.0208</td>
    </tr>
    <tr>
      <th>2019-06-30 22:00:00</th>
      <td>11037.539360</td>
      <td>963.543871</td>
      <td>0.0208</td>
    </tr>
    <tr>
      <th>2019-06-30 23:00:00</th>
      <td>10838.165248</td>
      <td>1152.810243</td>
      <td>0.0208</td>
    </tr>
  </tbody>
</table>



```python
plt.plot(df.price, c='black')
plt.title('Bitcoin Price 2017-07-01 to 2019-06-30')
plt.show()
```


![png](method-1/output_16_0.png)


We then created several more data fields intending to extract more information from the previous n-hour window


```python
interval = [6, 12, 24, 48, 120] # 0.25, 0.5, 1, 2, 5 days
for i in interval:
    for c in ['price', 'volume']:
        df[c+'_change_'+str(i)+'H']   = df[c]/df[c].shift(i)-1
        df[c+'_high_'+str(i)+'H']     = df[c].rolling(i).max().shift(1) / df[c]
        df[c+'_low_'+str(i)+'H']      = df[c].rolling(i).min().shift(1) / df[c]
        df[c+'_avg_'+str(i)+'H']      = df[c].rolling(i).mean().shift(1) / df[c]  
        df[c+'_std_'+str(i)+'H']      = df[c].rolling(i).std().shift(1) / df[c] * np.sqrt(24/i)

df.dropna(inplace=True)
disp(df.head())
```


<table>
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>price</th>
      <th>volume</th>
      <th>tr</th>
      <th>price_change_6H</th>
      <th>price_high_6H</th>
      <th>price_low_6H</th>
      <th>price_avg_6H</th>
      <th>price_std_6H</th>
      <th>volume_change_6H</th>
      <th>volume_high_6H</th>
      <th>volume_low_6H</th>
      <th>volume_avg_6H</th>
      <th>volume_std_6H</th>
      <th>price_change_12H</th>
      <th>price_high_12H</th>
      <th>price_low_12H</th>
      <th>price_avg_12H</th>
      <th>price_std_12H</th>
      <th>volume_change_12H</th>
      <th>volume_high_12H</th>
      <th>volume_low_12H</th>
      <th>volume_avg_12H</th>
      <th>volume_std_12H</th>
      <th>price_change_24H</th>
      <th>price_high_24H</th>
      <th>price_low_24H</th>
      <th>price_avg_24H</th>
      <th>price_std_24H</th>
      <th>volume_change_24H</th>
      <th>volume_high_24H</th>
      <th>volume_low_24H</th>
      <th>volume_avg_24H</th>
      <th>volume_std_24H</th>
      <th>price_change_48H</th>
      <th>price_high_48H</th>
      <th>price_low_48H</th>
      <th>price_avg_48H</th>
      <th>price_std_48H</th>
      <th>volume_change_48H</th>
      <th>volume_high_48H</th>
      <th>volume_low_48H</th>
      <th>volume_avg_48H</th>
      <th>volume_std_48H</th>
      <th>price_change_120H</th>
      <th>price_high_120H</th>
      <th>price_low_120H</th>
      <th>price_avg_120H</th>
      <th>price_std_120H</th>
      <th>volume_change_120H</th>
      <th>volume_high_120H</th>
      <th>volume_low_120H</th>
      <th>volume_avg_120H</th>
      <th>volume_std_120H</th>
    </tr>
    <tr>
      <th>time</th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>2017-07-06 00:00:00</th>
      <td>2607.823311</td>
      <td>233.619901</td>
      <td>0.0102</td>
      <td>0.005149</td>
      <td>1.001294</td>
      <td>0.994877</td>
      <td>0.998116</td>
      <td>0.005057</td>
      <td>-0.539692</td>
      <td>2.172459</td>
      <td>1.271991</td>
      <td>1.710225</td>
      <td>0.606196</td>
      <td>0.019447</td>
      <td>1.001294</td>
      <td>0.980924</td>
      <td>0.991722</td>
      <td>0.010182</td>
      <td>-0.137448</td>
      <td>2.604881</td>
      <td>0.986408</td>
      <td>1.724699</td>
      <td>0.659083</td>
      <td>0.012479</td>
      <td>1.001294</td>
      <td>0.973805</td>
      <td>0.985347</td>
      <td>0.008630</td>
      <td>-0.708220</td>
      <td>3.444264</td>
      <td>0.815879</td>
      <td>1.940980</td>
      <td>0.748083</td>
      <td>0.019561</td>
      <td>1.008966</td>
      <td>0.973805</td>
      <td>0.990540</td>
      <td>0.006865</td>
      <td>0.552344</td>
      <td>4.357035</td>
      <td>0.644187</td>
      <td>1.832178</td>
      <td>0.620839</td>
      <td>0.054336</td>
      <td>1.008966</td>
      <td>0.916032</td>
      <td>0.966001</td>
      <td>0.011353</td>
      <td>0.163482</td>
      <td>8.713623</td>
      <td>0.498690</td>
      <td>1.772706</td>
      <td>0.491582</td>
    </tr>
    <tr>
      <th>2017-07-06 01:00:00</th>
      <td>2592.974565</td>
      <td>229.561261</td>
      <td>0.0102</td>
      <td>-0.005044</td>
      <td>1.007028</td>
      <td>1.001879</td>
      <td>1.004691</td>
      <td>0.004088</td>
      <td>-0.415935</td>
      <td>1.872772</td>
      <td>1.017680</td>
      <td>1.541597</td>
      <td>0.657009</td>
      <td>0.011195</td>
      <td>1.007028</td>
      <td>0.988929</td>
      <td>0.999000</td>
      <td>0.009511</td>
      <td>-0.622775</td>
      <td>2.650935</td>
      <td>1.003848</td>
      <td>1.741677</td>
      <td>0.698711</td>
      <td>0.011259</td>
      <td>1.007028</td>
      <td>0.979381</td>
      <td>0.991506</td>
      <td>0.009179</td>
      <td>-0.707043</td>
      <td>3.505159</td>
      <td>0.830303</td>
      <td>1.872374</td>
      <td>0.713401</td>
      <td>0.009083</td>
      <td>1.014744</td>
      <td>0.979381</td>
      <td>0.996615</td>
      <td>0.006895</td>
      <td>0.168152</td>
      <td>4.434067</td>
      <td>0.830303</td>
      <td>1.872115</td>
      <td>0.625493</td>
      <td>0.052367</td>
      <td>1.014744</td>
      <td>0.921278</td>
      <td>0.971965</td>
      <td>0.011479</td>
      <td>0.003091</td>
      <td>8.867680</td>
      <td>0.507507</td>
      <td>1.805239</td>
      <td>0.499861</td>
    </tr>
    <tr>
      <th>2017-07-06 02:00:00</th>
      <td>2595.240970</td>
      <td>111.498601</td>
      <td>0.0102</td>
      <td>-0.005029</td>
      <td>1.006148</td>
      <td>0.999127</td>
      <td>1.002969</td>
      <td>0.005542</td>
      <td>-0.624789</td>
      <td>3.855797</td>
      <td>2.058871</td>
      <td>2.929583</td>
      <td>1.561810</td>
      <td>0.009963</td>
      <td>1.006148</td>
      <td>0.989687</td>
      <td>0.999049</td>
      <td>0.008379</td>
      <td>-0.765640</td>
      <td>4.551893</td>
      <td>2.058871</td>
      <td>3.302634</td>
      <td>1.296594</td>
      <td>0.016319</td>
      <td>1.006148</td>
      <td>0.978526</td>
      <td>0.991104</td>
      <td>0.009312</td>
      <td>-0.861432</td>
      <td>7.216670</td>
      <td>1.709488</td>
      <td>3.647934</td>
      <td>1.347291</td>
      <td>0.000808</td>
      <td>1.013858</td>
      <td>0.978526</td>
      <td>0.995932</td>
      <td>0.006872</td>
      <td>-0.870219</td>
      <td>9.129174</td>
      <td>1.709488</td>
      <td>3.860618</td>
      <td>1.283035</td>
      <td>0.063050</td>
      <td>1.013858</td>
      <td>0.920474</td>
      <td>0.971530</td>
      <td>0.011491</td>
      <td>-0.765300</td>
      <td>18.257410</td>
      <td>1.044891</td>
      <td>3.716808</td>
      <td>1.029132</td>
    </tr>
    <tr>
      <th>2017-07-06 03:00:00</th>
      <td>2601.939179</td>
      <td>154.465403</td>
      <td>0.0102</td>
      <td>0.001575</td>
      <td>1.003558</td>
      <td>0.996555</td>
      <td>0.999547</td>
      <td>0.005543</td>
      <td>-0.640708</td>
      <td>2.783251</td>
      <td>0.721835</td>
      <td>1.914348</td>
      <td>1.612821</td>
      <td>0.013029</td>
      <td>1.003558</td>
      <td>0.987139</td>
      <td>0.997297</td>
      <td>0.007360</td>
      <td>-0.329707</td>
      <td>3.285718</td>
      <td>0.721835</td>
      <td>2.187443</td>
      <td>1.098140</td>
      <td>0.017659</td>
      <td>1.003558</td>
      <td>0.976007</td>
      <td>0.989220</td>
      <td>0.009328</td>
      <td>-0.719538</td>
      <td>4.131480</td>
      <td>0.721835</td>
      <td>2.446232</td>
      <td>0.882973</td>
      <td>-0.004151</td>
      <td>1.011248</td>
      <td>0.976007</td>
      <td>0.993385</td>
      <td>0.006859</td>
      <td>-0.848249</td>
      <td>6.589761</td>
      <td>0.721835</td>
      <td>2.685895</td>
      <td>0.903309</td>
      <td>0.062422</td>
      <td>1.011248</td>
      <td>0.918104</td>
      <td>0.969522</td>
      <td>0.011449</td>
      <td>-0.131612</td>
      <td>13.178846</td>
      <td>0.721835</td>
      <td>2.663309</td>
      <td>0.746976</td>
    </tr>
    <tr>
      <th>2017-07-06 04:00:00</th>
      <td>2594.198903</td>
      <td>323.934946</td>
      <td>0.0102</td>
      <td>-0.006510</td>
      <td>1.006553</td>
      <td>0.999528</td>
      <td>1.002792</td>
      <td>0.005453</td>
      <td>-0.093037</td>
      <td>1.273228</td>
      <td>0.344201</td>
      <td>0.771118</td>
      <td>0.713993</td>
      <td>0.006701</td>
      <td>1.006553</td>
      <td>0.993343</td>
      <td>1.001348</td>
      <td>0.005868</td>
      <td>-0.345152</td>
      <td>1.566764</td>
      <td>0.344201</td>
      <td>1.023516</td>
      <td>0.558260</td>
      <td>0.021535</td>
      <td>1.006553</td>
      <td>0.978919</td>
      <td>0.992897</td>
      <td>0.009496</td>
      <td>-0.492401</td>
      <td>1.970058</td>
      <td>0.344201</td>
      <td>1.115490</td>
      <td>0.427613</td>
      <td>-0.005803</td>
      <td>1.014265</td>
      <td>0.978919</td>
      <td>0.996261</td>
      <td>0.006822</td>
      <td>0.102404</td>
      <td>2.598252</td>
      <td>0.344201</td>
      <td>1.225214</td>
      <td>0.392388</td>
      <td>0.057479</td>
      <td>1.014265</td>
      <td>0.920843</td>
      <td>0.972906</td>
      <td>0.011490</td>
      <td>1.679001</td>
      <td>6.284212</td>
      <td>0.344201</td>
      <td>1.269372</td>
      <td>0.356447</td>
    </tr>
  </tbody>
</table>


# PCA

Due to the large number of features created in the last step, we use PCA to reduce the dimensionality of the data. Aside from price, 15 other principal components are retained. Since we mostly care about predicting accuracy, therefore we are okay with losing some interpretability in the PCA process.  


```python
X = StandardScaler().fit_transform(df.iloc[:, 3:])
comp = 15
pca = PCA(n_components=comp)
X_pca = pca.fit_transform(X)
np.round(pca.explained_variance_ratio_, 2)
```




    array([0.29, 0.23, 0.13, 0.06, 0.05, 0.03, 0.03, 0.02, 0.02, 0.02, 0.01,
           0.01, 0.01, 0.01, 0.01])




```python
np.round(np.sum(pca.explained_variance_ratio_), 2)
```




    0.93




```python
df_pca = pd.DataFrame(X_pca, index=df.index, columns = ['PC' + str(i) for i in range(1, comp+1)])
df = pd.DataFrame(df.iloc[:, 0:3]).join(df_pca)
disp(df.head())
```


<table>
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>price</th>
      <th>volume</th>
      <th>tr</th>
      <th>PC1</th>
      <th>PC2</th>
      <th>PC3</th>
      <th>PC4</th>
      <th>PC5</th>
      <th>PC6</th>
      <th>PC7</th>
      <th>PC8</th>
      <th>PC9</th>
      <th>PC10</th>
      <th>PC11</th>
      <th>PC12</th>
      <th>PC13</th>
      <th>PC14</th>
      <th>PC15</th>
    </tr>
    <tr>
      <th>time</th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>2017-07-06 00:00:00</th>
      <td>2607.823311</td>
      <td>233.619901</td>
      <td>0.0102</td>
      <td>1.204847</td>
      <td>-1.442388</td>
      <td>-0.936078</td>
      <td>0.562964</td>
      <td>-1.802252</td>
      <td>-0.126177</td>
      <td>-2.115852</td>
      <td>0.258446</td>
      <td>0.547159</td>
      <td>-0.005956</td>
      <td>-0.345683</td>
      <td>-0.077257</td>
      <td>-0.389290</td>
      <td>-0.253596</td>
      <td>0.501094</td>
    </tr>
    <tr>
      <th>2017-07-06 01:00:00</th>
      <td>2592.974565</td>
      <td>229.561261</td>
      <td>0.0102</td>
      <td>1.072486</td>
      <td>-0.509851</td>
      <td>-1.208146</td>
      <td>1.100969</td>
      <td>-1.991122</td>
      <td>0.106322</td>
      <td>-1.995090</td>
      <td>0.089313</td>
      <td>0.690748</td>
      <td>-0.003055</td>
      <td>-0.152291</td>
      <td>-0.266696</td>
      <td>-0.403753</td>
      <td>-0.415290</td>
      <td>0.602009</td>
    </tr>
    <tr>
      <th>2017-07-06 02:00:00</th>
      <td>2595.240970</td>
      <td>111.498601</td>
      <td>0.0102</td>
      <td>6.313332</td>
      <td>0.286169</td>
      <td>-0.274636</td>
      <td>1.772318</td>
      <td>-3.465762</td>
      <td>0.816421</td>
      <td>-5.245687</td>
      <td>0.737407</td>
      <td>1.652572</td>
      <td>0.043234</td>
      <td>0.118171</td>
      <td>-0.658779</td>
      <td>-0.606447</td>
      <td>-0.557087</td>
      <td>0.499793</td>
    </tr>
    <tr>
      <th>2017-07-06 03:00:00</th>
      <td>2601.939179</td>
      <td>154.465403</td>
      <td>0.0102</td>
      <td>1.986983</td>
      <td>-0.820551</td>
      <td>-1.195466</td>
      <td>0.697308</td>
      <td>-1.574198</td>
      <td>0.289253</td>
      <td>-1.100313</td>
      <td>0.593288</td>
      <td>0.655685</td>
      <td>-0.005791</td>
      <td>-0.018679</td>
      <td>-0.152047</td>
      <td>-0.354950</td>
      <td>-0.493463</td>
      <td>0.640942</td>
    </tr>
    <tr>
      <th>2017-07-06 04:00:00</th>
      <td>2594.198903</td>
      <td>323.934946</td>
      <td>0.0102</td>
      <td>-1.350755</td>
      <td>-0.873287</td>
      <td>-1.805126</td>
      <td>0.663435</td>
      <td>-0.972641</td>
      <td>0.036059</td>
      <td>-0.009574</td>
      <td>0.000981</td>
      <td>0.200082</td>
      <td>0.315963</td>
      <td>-0.225084</td>
      <td>-0.120908</td>
      <td>-0.308701</td>
      <td>-0.390018</td>
      <td>0.597231</td>
    </tr>
  </tbody>
</table>


# Modeling

Train and test sets are created for modeling purpose. Since it is time series data, randomization will not be performed. Rather, both train and test sets are chosen such that they both include a market upturn and market downturn.


```python
train  = df.loc['2017-07-01':'2018-06-30']
test   = df.loc['2018-07-01':'2019-06-30']
```

Here we specify some modeling parameters. The trading frequency is set to one day.


```python
trade_interval      = '1H'
trade_interval_min  = 60
ann_factor          = 24 * 365
training_threshold  = 0.0075
transaction_fee     = 0.0025
```

Create a model engine that fit the train data and use grid search CV to tune the parameter grid. A long trade will be executed only if the model predict a next-5-day up move in the last 24 consecutive hours. This limits the frequency of trade which reduce the impact of the relatively large transaction fee per trade. The training threshold is set to 75 bps, which means the model is train to identify a potential up move of more than 75 bps in the next 5 days.

```python
def run_model(Model, model_name, param, param_init, param_grid, search=False):
    # prepare data
    train_copy = train.resample(trade_interval).first()
    test_copy = test.resample(trade_interval).first()
    train_copy.dropna(inplace=True)
    test_copy.dropna(inplace=True)

    indicator = 24  # hr
    offset    = 120 # hr

    X_train = train_copy.iloc[:-offset, 3:]
    Y_train = (train_copy.price.shift(-offset)/train_copy.price)[:-offset] > (1 + training_threshold)
    X_test  = test_copy.iloc[:-offset, 3:]
    Y_test  = (test_copy.price.shift(-offset)/test_copy.price)[:-offset] > (1 + training_threshold)


    # run model
    if search:
        model = GridSearchCV(estimator=Model(**param_init),
                             cv=KFold(n_splits=5, random_state=0),
                             scoring='precision',
                             param_grid=param_grid).fit(X_train, Y_train)
        print(f'cv precision: {round(model.best_score_, 2)}, best param: {model.best_params_}')
    else:
        model = Model(**param).fit(X_train, Y_train)

    Y_pred    = model.predict(X_test)
    cm        = confusion_matrix(Y_test, Y_pred)
    precision = round(cm[1][1]/(cm[1][1] + cm[0][1]), 2)

    # calculate pnl
    # test_copy['ind']     = np.append(Y_pred, False)
    # test_copy['pnl']     = test_copy.ind * (test_copy.price.shift(-1) / test_copy.price)
    test_copy['pred'] = np.append(Y_pred, [False] * offset)
    test_copy['ind']  = test_copy.pred.rolling(indicator).sum() == indicator
    test_copy['buy']  = test_copy.ind.rolling(offset).sum() > 0

    test_copy['pnl']  = test_copy.buy * (test_copy.price.shift(-1) / test_copy.price)
    test_copy.pnl.replace(0, 1, inplace=True)
    test_copy.dropna(inplace=True)

    test_copy['fee']  = np.where(test_copy.ind != test_copy.ind.shift(1), 1-transaction_fee, 1)
    test_copy.pnl     *= test_copy.fee

    test_pnl  = round(test_copy.pnl.cumprod()[-1], 2)
    test_spr  = round(np.mean(test_copy.pnl - 1 - test_copy.tr/(ann_factor))
                      / (test_copy.pnl - 1).std() * np.sqrt(ann_factor), 2)

    print(f'test precision: {precision}; pnl: {test_pnl}, spr: {test_spr}')
    return test_copy.pnl, precision, test_pnl, test_spr
```

## Baseline


```python
baseline        = test.resample(trade_interval).first()
baseline['pnl'] = baseline.price / baseline.price.shift(1) - 1
baseline_pnl    = round(baseline.price.iloc[-1] / baseline.price.iloc[0], 2)
baseline_spr    = round(np.mean(baseline.pnl - baseline.tr/(ann_factor))
                        / baseline.pnl.std() * np.sqrt(ann_factor), 2)

result = test[['price']].copy().rename({'price': 'Baseline'}, axis=1)/test.price.iloc[0]*1000
comp = pd.DataFrame({'Strategy': 'Baseline', 'Precision': 'NA',
                     'P&L': baseline_pnl, 'Sharpe Ratio': baseline_spr}, index=[0])
print(f'test precision: {np.NaN}; pnl: {baseline_pnl}, spr: {baseline_spr}')
```

test precision: nan; pnl: 1.69, spr: 1.14


## Logistic Regression


```python
Model      = LogisticRegression
model_name = 'Logistic Regression'
param      = {'class_weight':'balanced',
              'solver':'liblinear',
              'random_state': 0,
              'C': 0.001,
              'penalty': 'l2'}
param_init = {'random_state': 0, 'class_weight': 'balanced'}
param_grid = {'C': [1e-2, 1e-1, 1, 10], 'penalty': ['l1', 'l2']}

a, b, c, d = run_model(Model, model_name, param, param_init, param_grid, search=True)
result     = result.join(a.cumprod() * 1000).rename({'pnl': model_name}, axis=1).dropna()
comp       = comp.append({'Strategy': model_name, 'Precision': b, 'P&L': c, 'Sharpe Ratio': d}, ignore_index=True)
```

cv precision: 0.52, best param: {'C': 0.01, 'penalty': 'l1'}
test precision: 0.47; pnl: 1.14, spr: 0.47


## Linear Discriminant Analysis


```python
Model      = LinearDiscriminantAnalysis
model_name = 'Linear Discriminant Analysis'
param      = {'solver': 'svd', 'n_components': None}
param_init = {}
param_grid = {'solver': ['svd', 'lsqr'], 'n_components': [None, 5, 10, 25]}

a, b, c, d = run_model(Model, model_name, param, param_init, param_grid, search=True)
result     = result.join(a.cumprod() * 1000).rename({'pnl': model_name}, axis=1).dropna()
comp       = comp.append({'Strategy': model_name, 'Precision': b, 'P&L': c, 'Sharpe Ratio': d}, ignore_index=True)
```

cv precision: 0.5, best param: {'n_components': None, 'solver': 'svd'}
test precision: 0.47; pnl: 0.85, spr: -0.17


## KNN


```python
Model      = KNeighborsClassifier
model_name = 'KNN'
param      = {'p': 2, 'leaf_size': 2, 'n_neighbors': 100}
param_init = {'p': 2}
param_grid = {'n_neighbors': [5, 25, 100], 'leaf_size': [2, 25, 100]}

a, b, c, d = run_model(Model, model_name, param, param_init, param_grid, search=True)
result     = result.join(a.cumprod() * 1000).rename({'pnl': model_name}, axis=1).dropna()
comp       = comp.append({'Strategy': model_name, 'Precision': b, 'P&L': c, 'Sharpe Ratio': d}, ignore_index=True)
```

cv precision: 0.53, best param: {'leaf_size': 2, 'n_neighbors': 100}
test precision: 0.5; pnl: 1.95, spr: 1.85


## Decision Tree


```python
Model      = DecisionTreeClassifier
model_name = 'Decision Tree'
param      = {'random_state':0, 'criterion': 'gini', 'max_depth': None, 'max_features': 10}
param_init = {'random_state':0}
param_grid = {'criterion': ['gini', 'entropy'],
              'max_depth': [None, 5, 10, 25],
              'max_features': [None, 'auto', 5, 10]}

a, b, c, d = run_model(Model, model_name, param, param_init, param_grid, search=True)
result     = result.join(a.cumprod() * 1000).rename({'pnl': model_name}, axis=1).dropna()
comp       = comp.append({'Strategy': model_name, 'Precision': b, 'P&L': c, 'Sharpe Ratio': d}, ignore_index=True)
```

cv precision: 0.53, best param: {'criterion': 'gini', 'max_depth': 10, 'max_features': 5}
test precision: 0.49; pnl: 1.61, spr: 1.84


## Random Forest


```python
Model      = RandomForestClassifier
model_name = 'Random Forest'
param      = {'class_weight':'balanced',
              'random_state': 0,
              'criterion': 'entropy',
              'max_depth': 10,
              'max_features': 5,
              'n_estimators': 200}
param_init = {'class_weight':'balanced', 'random_state': 0, 'n_estimators': 200}
param_grid = {'criterion': ['gini', 'entropy'],
              'max_depth': [5, 25],
              'max_features': [5, 10]}

a, b, c, d = run_model(Model, model_name, param, param_init, param_grid, search=True)
result     = result.join(a.cumprod() * 1000).rename({'pnl': model_name}, axis=1).dropna()
comp       = comp.append({'Strategy': model_name, 'Precision': b, 'P&L': c, 'Sharpe Ratio': d}, ignore_index=True)
```

cv precision: 0.53, best param: {'criterion': 'gini', 'max_depth': 5, 'max_features': 10}
test precision: 0.53; pnl: 1.55, spr: 1.16


## AdaBoost


```python
Model      = AdaBoostClassifier
model_name = 'AdaBoost'
param      = {'random_state': 0, 'algorithm': 'SAMME.R', 'n_estimators': 200, 'learning_rate': 0.1}
param_init = {'random_state': 0, 'algorithm': 'SAMME.R', 'n_estimators': 200}
param_grid = {'learning_rate': [1e-2, 1e-1, 1, 10]}

a, b, c, d = run_model(Model, model_name, param, param_init, param_grid, search=True)
result     = result.join(a.cumprod() * 1000).rename({'pnl': model_name}, axis=1).dropna()
comp       = comp.append({'Strategy': model_name, 'Precision': b, 'P&L': c, 'Sharpe Ratio': d}, ignore_index=True)
```

cv precision: 0.52, best param: {'learning_rate': 0.01}
test precision: 0.5; pnl: 0.86, spr: -0.09


## Gradient Boost


```python
Model      = GradientBoostingClassifier
model_name = 'Gradient Boost'
param      = {'random_state': 0, 'warm_start': True, 'n_estimators': 200,
              'max_depth': 10,
              'max_features': 10,
              'learning_rate': 0.1}
param_init = {'random_state': 0, 'warm_start': True, 'n_estimators': 200,}
param_grid = {'max_depth': [5, 25],
              'max_features': [5, 10],
              'learning_rate': [1e-2, 1e-1, 1, 10]}

a, b, c, d = run_model(Model, model_name, param, param_init, param_grid, search=True)
result     = result.join(a.cumprod() * 1000).rename({'pnl': model_name}, axis=1).dropna()
comp       = comp.append({'Strategy': model_name, 'Precision': b, 'P&L': c, 'Sharpe Ratio': d}, ignore_index=True)
```

cv precision: 0.54, best param: {'learning_rate': 10, 'max_depth': 5, 'max_features': 5}
test precision: 0.48; pnl: 1.06, spr: 0.33


## XGBoost


```python
set_start_method('forkserver', force=True) # enabling multi-threading
```


```python
Model      = XGBClassifier
model_name = 'XGBoost'
param      = {'n_jobs':4, 'seed':0, 'n_estimators': 200,
              'max_depth': 5,
              'min_child_weight': 1,
              'gamma': 10,
              'learning_rate': 0.01}
param_init = {'n_jobs':4, 'seed':0, 'n_estimators': 200}
param_grid = {'max_depth': [5, 25],
              'min_child_weight': [1, 5],
              'gamma': [1e-2, 1e-1, 1, 10],
              'learning_rate': [1e-2, 1e-1, 1, 10]}

a, b, c, d = run_model(Model, model_name, param, param_init, param_grid, search=True)
result     = result.join(a.cumprod() * 1000).rename({'pnl': model_name}, axis=1).dropna()
comp       = comp.append({'Strategy': model_name, 'Precision': b, 'P&L': c, 'Sharpe Ratio': d}, ignore_index=True)
```

cv precision: 0.52, best param: {'gamma': 10, 'learning_rate': 0.01, 'max_depth': 25, 'min_child_weight': 1}
test precision: 0.52; pnl: 1.33, spr: 0.86


## SVC


```python
Model      = SVC
model_name = 'SVC'
param      = {'probability':True, 'class_weight':'balanced', 'C': 10, 'gamma': 0.01}
param_init = {'probability':True, 'class_weight':'balanced'}
param_grid = {'C': [1e-2, 1e-1, 1, 10],
              'gamma': [1e-2, 1e-1, 1, 10]}

a, b, c, d = run_model(Model, model_name, param, param_init, param_grid, search=True)
result     = result.join(a.cumprod() * 1000).rename({'pnl': model_name}, axis=1).dropna()
comp       = comp.append({'Strategy': model_name, 'Precision': b, 'P&L': c, 'Sharpe Ratio': d}, ignore_index=True)
```

cv precision: 0.64, best param: {'C': 0.1, 'gamma': 1}
test precision: 0.47; pnl: 1.31, spr: 0.73


## MLP Classificer


```python
Model      = MLPClassifier
model_name = 'MLP Classifier'
param      = {'random_state': 0, 'hidden_layer_sizes': (25, 25), 'alpha': 0.01}
param_init = {'random_state': 0}
param_grid = {# 'hidden_layer_sizes': [x for x in itertools.product((5, 25, 100),repeat=2)],
              'alpha'             : [1e-2, 1e-1, 1, 10],
              # 'activation'        : ['identity', 'logistic', 'tanh', 'relu'],
              # 'solver'            : ['lbfgs', 'sgd', 'adam'],
              # 'learning_rate'     : ['constant', 'invscaling', 'adaptive'],
              # 'max_itr'           : [100, 200, 1000]
             }


a, b, c, d = run_model(Model, model_name, param, param_init, param_grid, search=True)
result     = result.join(a.cumprod() * 1000).rename({'pnl': model_name}, axis=1).dropna()
comp       = comp.append({'Strategy': model_name, 'Precision': b, 'P&L': c, 'Sharpe Ratio': d}, ignore_index=True)
```

cv precision: 0.53, best param: {'alpha': 1}
test precision: 0.55; pnl: 2.06, spr: 1.79


# Result

The results are summarized as follow.


```python
disp(comp.replace('NA', 0).sort_values('P&L', ascending=False), 20)
```


<table>
  <thead>
    <tr style="text-align: center;">
      <th></th>
      <th>Strategy</th>
      <th>Precision</th>
      <th>P&amp;L</th>
      <th>Sharpe Ratio</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>10</th>
      <td>MLP Classifier</td>
      <td>0.55</td>
      <td>2.06</td>
      <td>1.79</td>
    </tr>
    <tr>
      <th>3</th>
      <td>KNN</td>
      <td>0.50</td>
      <td>1.95</td>
      <td>1.85</td>
    </tr>
    <tr>
      <th>0</th>
      <td>Baseline</td>
      <td>0.00</td>
      <td>1.69</td>
      <td>1.14</td>
    </tr>
    <tr>
      <th>4</th>
      <td>Decision Tree</td>
      <td>0.49</td>
      <td>1.61</td>
      <td>1.84</td>
    </tr>
    <tr>
      <th>5</th>
      <td>Random Forest</td>
      <td>0.53</td>
      <td>1.55</td>
      <td>1.16</td>
    </tr>
    <tr>
      <th>8</th>
      <td>XGBoost</td>
      <td>0.52</td>
      <td>1.33</td>
      <td>0.86</td>
    </tr>
    <tr>
      <th>9</th>
      <td>SVC</td>
      <td>0.47</td>
      <td>1.31</td>
      <td>0.73</td>
    </tr>
    <tr>
      <th>1</th>
      <td>Logistic Regression</td>
      <td>0.47</td>
      <td>1.14</td>
      <td>0.47</td>
    </tr>
    <tr>
      <th>7</th>
      <td>Gradient Boost</td>
      <td>0.48</td>
      <td>1.06</td>
      <td>0.33</td>
    </tr>
    <tr>
      <th>6</th>
      <td>AdaBoost</td>
      <td>0.50</td>
      <td>0.86</td>
      <td>-0.09</td>
    </tr>
    <tr>
      <th>2</th>
      <td>Linear Discriminant Analysis</td>
      <td>0.47</td>
      <td>0.85</td>
      <td>-0.17</td>
    </tr>
  </tbody>
</table>


Plotting the cumulative return for each strategy with transaction fee reflected.


```python
plt.plot(result)
plt.legend(result.columns, frameon=False)
plt.xticks(rotation=30)
plt.gca().xaxis.set_major_locator(ticker.MultipleLocator(30))
plt.ylabel('Cumulative Value Based on $1000 Investment')
plt.show()
```


![png](method-1/output_58_0.png)

<br />


<br />

# <span id="02">Momentum Trading</span> <sup>[&#8634;](#nav)</sup>
In this research I studied on the performance of simple and exponential moving average crossover strategies, with window sizes chosen by optimizing in-sample PNL, sharpe ratio and 30-day maximum drawdown. The calibrated strategy performs well, earning 500% cumulative return compared to baseline and a sharpe ratio of 1.30. The the 30-day maximum drawdown is similar to the baseline.

<table>
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>Strategy</th>
      <th>P&amp;L</th>
      <th>Sharpe Ratio</th>
      <th>Maximum Drawdown</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>0</th>
      <td>Baseline</td>
      <td>0.28</td>
      <td>-1.48</td>
      <td>0.35</td>
    </tr>
    <tr>
      <th>1</th>
      <td>MA</td>
      <td>1.54</td>
      <td>1.30</td>
      <td>0.37</td>
    </tr>
    <tr>
      <th>2</th>
      <td>EWMA</td>
      <td>1.45</td>
      <td>1.10</td>
      <td>0.38</td>
    </tr>
  </tbody>
</table>



# Motivation

It is no secret that price manipulations have always plagued the rising crypto-market. In this [paper], the auther studies large transactions behind the `tether` coin, and showed more evidence supporting that each large move in the crypto-market usually only come from the act of only a few. In this type of regime, I argue that technical indicator may be a better bet to profit compared to any attempt to apply fundamental analysis, because an increase in price no longer comes from the increase in a crypto's intrinsic value, but rather speculation and manipulation. In this exercise I will mainly focus on moving average crossover techniques and its optimization.

# Packages


```python
import itertools
from IPython.display import display, HTML, Image
import matplotlib.pyplot as plt
import matplotlib.ticker as ticker
import numpy as np
import pandas as pd
from pandas.plotting import register_matplotlib_converters
import warnings

register_matplotlib_converters()
warnings.filterwarnings("ignore")

plt.rcParams['font.family'] = "serif"
plt.rcParams['font.serif'] = "DejaVu Serif"
plt.rcParams['figure.figsize'] = (12, 6)
plt.rcParams['figure.dpi'] = 150
plt.rcParams['lines.linewidth'] = 0.75
pd.set_option('max_row', 10)
```

# Function


```python
def disp(df):
    return display(HTML(df.to_html(max_rows=10, header=True).replace('<table border="1" class="dataframe">','<table>')))
```

# Data Exploration

I got the preliminary bitcoin data from [bitcoincharts](https://api.bitcoincharts.com/v1/csv/). Data include price and volume information recorded by Bitstamp and split by seconds. This provide great granularity that can be grouped into any desirable levels later on.


```python
data = pd.read_csv('bitstampUSD.csv', header=None, names=['time', 'price', 'volume'])
data['time'] = pd.to_datetime(data['time'], unit='s')
data.set_index('time', inplace=True)
```

Get 3-month treasury data.


```python
url = 'https://fred.stlouisfed.org/graph/fredgraph.csv?id=DTB3'
tr  = pd.read_csv(url, index_col=0, parse_dates=True)
```

Data are grouped in to daily, with average applied to price and sum applied to trade volume. The backtest period is selected to be from 2018 to 2019, where the market was in continuous downturn. This ensure that our strategy performs well in adverse scenarios.


```python
df1 = data.loc['2018-01-01':'2019-01-01'].resample('1D').agg({'price': np.mean, 'volume': np.sum})
df2 = tr.loc['2018-01-01':'2019-01-01']
df = df1.join(df2).replace('.', np.NaN).fillna(method='ffill').fillna(method='bfill').rename({'DTB3': 'tr'}, axis=1)
df.tr = df.tr.astype(float)/100
disp(df)
```


<table>
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>price</th>
      <th>volume</th>
      <th>tr</th>
    </tr>
    <tr>
      <th>time</th>
      <th></th>
      <th></th>
      <th></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>2018-01-01</th>
      <td>13386.429268</td>
      <td>7688.030685</td>
      <td>0.0142</td>
    </tr>
    <tr>
      <th>2018-01-02</th>
      <td>14042.643870</td>
      <td>16299.669303</td>
      <td>0.0142</td>
    </tr>
    <tr>
      <th>2018-01-03</th>
      <td>14947.898046</td>
      <td>12275.001197</td>
      <td>0.0139</td>
    </tr>
    <tr>
      <th>2018-01-04</th>
      <td>14802.363927</td>
      <td>15004.018593</td>
      <td>0.0139</td>
    </tr>
    <tr>
      <th>2018-01-05</th>
      <td>15967.972719</td>
      <td>16248.914680</td>
      <td>0.0137</td>
    </tr>
    <tr>
      <th>...</th>
      <td>...</td>
      <td>...</td>
      <td>...</td>
    </tr>
    <tr>
      <th>2018-12-28</th>
      <td>3752.739978</td>
      <td>13055.718407</td>
      <td>0.0235</td>
    </tr>
    <tr>
      <th>2018-12-29</th>
      <td>3862.153295</td>
      <td>6901.382332</td>
      <td>0.0235</td>
    </tr>
    <tr>
      <th>2018-12-30</th>
      <td>3783.210991</td>
      <td>5736.453708</td>
      <td>0.0235</td>
    </tr>
    <tr>
      <th>2018-12-31</th>
      <td>3745.258717</td>
      <td>6667.163737</td>
      <td>0.0240</td>
    </tr>
    <tr>
      <th>2019-01-01</th>
      <td>3709.889253</td>
      <td>5149.606277</td>
      <td>0.0240</td>
    </tr>
  </tbody>
</table>



```python
plt.plot(df.price, c='tab:grey')
plt.ylabel('Bitcoin Price in USD')
plt.show()
```


![png](method-2/output_15_0.png)


# Simple Moving Average

A simple moving average strategy use the cross-over point of two moving averages as the trading signal. Here we use grid-search to find out the window size pair that optimizes our desired metrics, namely P&L, Sharpe ratio and 30-day maximum drawdown.


```python
def moving_average(df0, ma1, ma2, transactionFee=0, runBaseline=False, returnStats=True, ewma=False):
    df = df0.copy()
    if ewma:
        df['ma'+str(ma1)] = df.price.ewm(span=ma1).mean()
        df['ma'+str(ma2)] = df.price.ewm(span=ma2).mean()
    else:
        df['ma'+str(ma1)] = df.price.rolling(ma1).mean()
        df['ma'+str(ma2)] = df.price.rolling(ma2).mean()

    df['ind'] = df['ma'+str(ma1)] > df['ma'+str(ma2)]
    df.dropna(inplace=True)
    df['buy'] = (df.ind != df.ind.shift(1)) & df.ind & (df.index != df.index[0])
    df['sell'] = (df.ind != df.ind.shift(1)) & df.ind.shift(1) & (df.buy.cumsum() > 0)

    if runBaseline:
        df.ind = 1
        df.buy = 1

    df['pnl'] = df.ind * (df.buy.cumsum() > 0) * df.price.shift(-1) / df.price
    df.pnl = df.pnl * np.where(df.ind != df.ind.shift(1), 1-transactionFee, 1)
    df.dropna(inplace=True)
    df.pnl.replace(0, 1, inplace=True)

    if returnStats:
        df['tr_daily'] = (1 + df.tr)**(1/365) - 1
        pnl            = round(df.pnl.cumprod()[-1], 2)
        sharpe_ratio   = round(np.mean(df.pnl-1-df.tr_daily) / np.std(df.pnl-1) * np.sqrt(365), 2)
        mdd_dur        = 30
        max_draw_down  = round(np.max(df.pnl.cumprod().rolling(mdd_dur).max() -
                                     df.pnl.cumprod().shift(mdd_dur)), 2)
        return pnl, sharpe_ratio, max_draw_down
    else:
        return df
```

First let's compute the baseline results, from a simple buy and hold strategy.


```python
pnl, spr, mdd = moving_average(df, 1, 1, runBaseline=True)
comp = pd.DataFrame({'Strategy': 'Baseline', 'P&L': pnl, 'Sharpe Ratio': spr, 'Maximum Drawdown': mdd}, index=[0])
disp(comp)
```


<table>
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>Strategy</th>
      <th>P&amp;L</th>
      <th>Sharpe Ratio</th>
      <th>Maximum Drawdown</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>0</th>
      <td>Baseline</td>
      <td>0.28</td>
      <td>-1.48</td>
      <td>0.35</td>
    </tr>
  </tbody>
</table>


Performing grid-search for the optimal window size pair. Note that 25bps of transaction fee is added, this is to reflect the typical fee charged by crypto exchanges. I used coinbase pro's fee here as an example.


```python
fee = 0.0025
test_range = np.arange(1, 61)
result_ma = pd.DataFrame(columns=['Strategy','MA1', 'MA2', 'P&L', 'Sharpe Ratio', 'Maximum Drawdown'])

# grid-search
for ma1 in test_range:
    for ma2 in test_range:
        if ma2 > ma1 + 3:
            pnl, spr, mdd = moving_average(df, ma1, ma2, transactionFee=fee)
            result_ma = result_ma.append({'Strategy': 'MA', 'MA1': ma1, 'MA2': ma2,
                                          'P&L': pnl,
                                          'Sharpe Ratio': spr,
                                          'Maximum Drawdown': mdd}, ignore_index=True)
```


```python
disp(result_ma.sort_values('P&L', ascending=False).head())
```


<table>
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>Strategy</th>
      <th>MA1</th>
      <th>MA2</th>
      <th>P&amp;L</th>
      <th>Sharpe Ratio</th>
      <th>Maximum Drawdown</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>2</th>
      <td>MA</td>
      <td>1</td>
      <td>7</td>
      <td>1.54</td>
      <td>1.30</td>
      <td>0.37</td>
    </tr>
    <tr>
      <th>3</th>
      <td>MA</td>
      <td>1</td>
      <td>8</td>
      <td>1.31</td>
      <td>0.86</td>
      <td>0.34</td>
    </tr>
    <tr>
      <th>12</th>
      <td>MA</td>
      <td>1</td>
      <td>17</td>
      <td>1.26</td>
      <td>0.81</td>
      <td>0.33</td>
    </tr>
    <tr>
      <th>11</th>
      <td>MA</td>
      <td>1</td>
      <td>16</td>
      <td>1.26</td>
      <td>0.81</td>
      <td>0.32</td>
    </tr>
    <tr>
      <th>9</th>
      <td>MA</td>
      <td>1</td>
      <td>14</td>
      <td>1.25</td>
      <td>0.78</td>
      <td>0.32</td>
    </tr>
  </tbody>
</table>



```python
disp(result_ma.sort_values('Sharpe Ratio', ascending=False).head())
```


<table>
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>Strategy</th>
      <th>MA1</th>
      <th>MA2</th>
      <th>P&amp;L</th>
      <th>Sharpe Ratio</th>
      <th>Maximum Drawdown</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>2</th>
      <td>MA</td>
      <td>1</td>
      <td>7</td>
      <td>1.54</td>
      <td>1.30</td>
      <td>0.37</td>
    </tr>
    <tr>
      <th>3</th>
      <td>MA</td>
      <td>1</td>
      <td>8</td>
      <td>1.31</td>
      <td>0.86</td>
      <td>0.34</td>
    </tr>
    <tr>
      <th>11</th>
      <td>MA</td>
      <td>1</td>
      <td>16</td>
      <td>1.26</td>
      <td>0.81</td>
      <td>0.32</td>
    </tr>
    <tr>
      <th>12</th>
      <td>MA</td>
      <td>1</td>
      <td>17</td>
      <td>1.26</td>
      <td>0.81</td>
      <td>0.33</td>
    </tr>
    <tr>
      <th>9</th>
      <td>MA</td>
      <td>1</td>
      <td>14</td>
      <td>1.25</td>
      <td>0.78</td>
      <td>0.32</td>
    </tr>
  </tbody>
</table>



```python
disp(result_ma.sort_values('Maximum Drawdown', ascending=True).head())
```


<table>
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>Strategy</th>
      <th>MA1</th>
      <th>MA2</th>
      <th>P&amp;L</th>
      <th>Sharpe Ratio</th>
      <th>Maximum Drawdown</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>1129</th>
      <td>MA</td>
      <td>26</td>
      <td>59</td>
      <td>0.51</td>
      <td>-3.38</td>
      <td>0.04</td>
    </tr>
    <tr>
      <th>1099</th>
      <td>MA</td>
      <td>25</td>
      <td>60</td>
      <td>0.54</td>
      <td>-3.19</td>
      <td>0.04</td>
    </tr>
    <tr>
      <th>1130</th>
      <td>MA</td>
      <td>26</td>
      <td>60</td>
      <td>0.52</td>
      <td>-3.29</td>
      <td>0.04</td>
    </tr>
    <tr>
      <th>1160</th>
      <td>MA</td>
      <td>27</td>
      <td>60</td>
      <td>0.52</td>
      <td>-3.35</td>
      <td>0.04</td>
    </tr>
    <tr>
      <th>1128</th>
      <td>MA</td>
      <td>26</td>
      <td>58</td>
      <td>0.54</td>
      <td>-3.01</td>
      <td>0.06</td>
    </tr>
  </tbody>
</table>


Choosing 1-7 as our selected window pair. Plotting the PNL over the 1-year backtest period.


```python
bt = df.copy()
bt['Baseline: Buy and Hold'] = bt.price/bt.price[0]
bt['Strategy 1: MA 1-7']          = moving_average(df.copy(), 1, 7, returnStats=False).pnl.cumprod()
bt['Strategy 2: MA 1-7 with Fee'] = moving_average(df.copy(), 1, 7, transactionFee=fee, returnStats=False).pnl.cumprod()

plt.plot(bt.iloc[:, 3], c='tab:grey')
plt.plot(bt.iloc[:, 4], c='tab:red')
plt.plot(bt.iloc[:, 5], c='tab:red', alpha=0.5)
plt.legend(bt.columns[3:6], frameon=False)
plt.ylabel('Cumulative Asset Value Based on $1 Investment')
plt.show()
```


![png](method-2/output_27_0.png)


It seems that the trading fee does not have a material impact on the result. We plot the buy/sell signals as follow.


```python
bt = df.copy()
ma = moving_average(bt, 1, 7, transactionFee=fee, returnStats=False)

plt.plot(bt.price, c='black', label='Bitcoin Price')
plt.plot(ma.price.loc[ma.buy], '^', markersize=3, color='g', label='Buy Signal')
plt.plot(ma.price.loc[ma.sell], 'v', markersize=3, color='r', label='Sell Signal')
plt.legend()
plt.show()
```


![png](method-2/output_29_0.png)


# EWMA

Perform the same grid-search optimization using EWMA (Exponentially Weighted Moving Averages).


```python
test_range = np.arange(1, 61)
result_ewma = pd.DataFrame(columns=['Strategy','MA1', 'MA2', 'P&L', 'Sharpe Ratio', 'Maximum Drawdown'])

# grid-search
for ma1 in test_range:
    for ma2 in test_range:
        if ma2 > ma1 + 3:
            pnl, spr, mdd = moving_average(df, ma1, ma2, transactionFee=fee, ewma=True)
            result_ewma = result_ewma.append({'Strategy': 'EWMA', 'MA1': ma1, 'MA2': ma2,
                                    'P&L': pnl,
                                    'Sharpe Ratio': spr,
                                    'Maximum Drawdown': mdd}, ignore_index=True)
```


```python
disp(result_ewma.sort_values('P&L', ascending=False).head())
```


<table>
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>Strategy</th>
      <th>MA1</th>
      <th>MA2</th>
      <th>P&amp;L</th>
      <th>Sharpe Ratio</th>
      <th>Maximum Drawdown</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>0</th>
      <td>EWMA</td>
      <td>1</td>
      <td>5</td>
      <td>1.45</td>
      <td>1.10</td>
      <td>0.38</td>
    </tr>
    <tr>
      <th>1</th>
      <td>EWMA</td>
      <td>1</td>
      <td>6</td>
      <td>1.39</td>
      <td>0.98</td>
      <td>0.39</td>
    </tr>
    <tr>
      <th>5</th>
      <td>EWMA</td>
      <td>1</td>
      <td>10</td>
      <td>1.38</td>
      <td>1.01</td>
      <td>0.32</td>
    </tr>
    <tr>
      <th>10</th>
      <td>EWMA</td>
      <td>1</td>
      <td>15</td>
      <td>1.36</td>
      <td>0.99</td>
      <td>0.38</td>
    </tr>
    <tr>
      <th>6</th>
      <td>EWMA</td>
      <td>1</td>
      <td>11</td>
      <td>1.31</td>
      <td>0.87</td>
      <td>0.31</td>
    </tr>
  </tbody>
</table>



```python
disp(result_ewma.sort_values('Sharpe Ratio', ascending=False).head())
```


<table>
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>Strategy</th>
      <th>MA1</th>
      <th>MA2</th>
      <th>P&amp;L</th>
      <th>Sharpe Ratio</th>
      <th>Maximum Drawdown</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>0</th>
      <td>EWMA</td>
      <td>1</td>
      <td>5</td>
      <td>1.45</td>
      <td>1.10</td>
      <td>0.38</td>
    </tr>
    <tr>
      <th>5</th>
      <td>EWMA</td>
      <td>1</td>
      <td>10</td>
      <td>1.38</td>
      <td>1.01</td>
      <td>0.32</td>
    </tr>
    <tr>
      <th>10</th>
      <td>EWMA</td>
      <td>1</td>
      <td>15</td>
      <td>1.36</td>
      <td>0.99</td>
      <td>0.38</td>
    </tr>
    <tr>
      <th>1</th>
      <td>EWMA</td>
      <td>1</td>
      <td>6</td>
      <td>1.39</td>
      <td>0.98</td>
      <td>0.39</td>
    </tr>
    <tr>
      <th>12</th>
      <td>EWMA</td>
      <td>1</td>
      <td>17</td>
      <td>1.31</td>
      <td>0.89</td>
      <td>0.38</td>
    </tr>
  </tbody>
</table>



```python
disp(result_ewma.sort_values('Maximum Drawdown', ascending=True).head())
```


<table>
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>Strategy</th>
      <th>MA1</th>
      <th>MA2</th>
      <th>P&amp;L</th>
      <th>Sharpe Ratio</th>
      <th>Maximum Drawdown</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>797</th>
      <td>EWMA</td>
      <td>17</td>
      <td>42</td>
      <td>0.51</td>
      <td>-2.34</td>
      <td>0.18</td>
    </tr>
    <tr>
      <th>1069</th>
      <td>EWMA</td>
      <td>25</td>
      <td>30</td>
      <td>0.53</td>
      <td>-2.22</td>
      <td>0.18</td>
    </tr>
    <tr>
      <th>1068</th>
      <td>EWMA</td>
      <td>25</td>
      <td>29</td>
      <td>0.51</td>
      <td>-2.29</td>
      <td>0.18</td>
    </tr>
    <tr>
      <th>1067</th>
      <td>EWMA</td>
      <td>24</td>
      <td>60</td>
      <td>0.67</td>
      <td>-1.92</td>
      <td>0.18</td>
    </tr>
    <tr>
      <th>1066</th>
      <td>EWMA</td>
      <td>24</td>
      <td>59</td>
      <td>0.67</td>
      <td>-1.92</td>
      <td>0.18</td>
    </tr>
  </tbody>
</table>


Selecting 1-7 as our window pair. Plotting the cumulative strategy return and buy/sell signals.


```python
bt = df.copy()
bt['Baseline: Buy and Hold'] = bt.price/bt.price[0]
bt['Strategy 1: EMWA 1-5 (Best PNL)']          = moving_average(df.copy(), 1, 5, returnStats=False, ewma=True).pnl.cumprod()
bt['Strategy 2: EMWA 1-5 (Best PNL) with Fee'] = moving_average(df.copy(), 1, 5, transactionFee=fee, returnStats=False, ewma=True).pnl.cumprod()

plt.plot(bt.iloc[:, 3], c='tab:grey')
plt.plot(bt.iloc[:, 4], c='tab:blue')
plt.plot(bt.iloc[:, 5], c='tab:blue', alpha=0.5)
plt.legend(bt.columns[3:6], frameon=False)
plt.ylabel('Cumulative Asset Value Based on $1 Investment')
plt.show()
```


![png](method-2/output_37_0.png)



```python
bt = df.copy()
ma = moving_average(bt, 1, 5, transactionFee=fee, returnStats=False, ewma=True).copy()

plt.plot(bt.price, c='black', label='Bitcoin Price')
plt.plot(ma.price.loc[ma.buy], '^', markersize=3, color='g', label='Buy Signal')
plt.plot(ma.price.loc[ma.sell], 'v', markersize=3, color='r', label='Sell Signal')
plt.legend()
plt.show()
```


![png](method-2/output_38_0.png)


Comparing the MA and EWMA strategies.


```python
bt = df.copy()
bt['Baseline: Buy and Hold'] = bt.price/bt.price[0]
bt['Strategy 1: Moving Average 1-7'] = moving_average(df.copy(), 1, 7, transactionFee=fee, returnStats=False).pnl.cumprod()
bt['Strategy 2: EWMA 1-5']           = moving_average(df.copy(), 1, 5, transactionFee=fee, returnStats=False, ewma=True).pnl.cumprod()

plt.plot(bt.iloc[:, 3], c='tab:grey')
plt.plot(bt.iloc[:, 4], c='tab:red')
plt.plot(bt.iloc[:, 5], c='tab:blue')
plt.legend(bt.columns[3:6], frameon=False)
plt.ylabel('Cumulative Asset Value Based on $1 Investment')
plt.show()
```


![png](method-2/output_40_0.png)


As we can see, the MA strategy slightly outperforms the EWMA strategy in all three metrics.


```python
comp = comp.append(result_ma.iloc[2, [0, 3, 4, 5]], ignore_index=True)
comp = comp.append(result_ewma.iloc[0, [0, 3, 4, 5]], ignore_index=True)
disp(comp)
```


<table>
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>Strategy</th>
      <th>P&amp;L</th>
      <th>Sharpe Ratio</th>
      <th>Maximum Drawdown</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>0</th>
      <td>Baseline</td>
      <td>0.28</td>
      <td>-1.48</td>
      <td>0.35</td>
    </tr>
    <tr>
      <th>1</th>
      <td>MA</td>
      <td>1.54</td>
      <td>1.30</td>
      <td>0.37</td>
    </tr>
    <tr>
      <th>2</th>
      <td>EWMA</td>
      <td>1.45</td>
      <td>1.10</td>
      <td>0.38</td>
    </tr>
  </tbody>
</table>


# Implementation

Starting 08-01-2019, I have implemented the optimal MA strategy on a VPS (virtual private server), running 24/7 through the coinbase pro api. Will post update on this periodically.

<br />


<br />

# <span id="03">Perpetual Swap Funding</span> <sup>[&#8634;](#nav)</sup>
# Background
In this research, we dive into the bitcoin [perpetual swap](https://www.bitmex.com/app/perpetualContractsGuide) contract on the BitMEX exchange. Specifically, we are interested at the predicting power of its funding structure and the subsequent applications to algorithmic trading.

Traditionally, `future` provides additional liquidity and leverage to market participants. With $10k$ USD, one may either buy $1$ Bitcoin, or $100$ Bitcoin futures which provide $100$x more gain potentials. However, every future contract has an expiry date and can be traded at significantly spread. The first Bitcoin future in the U.S. was traded on Dec 10, 2017 on the Cboe Futures Exchange.

The Bitcoin `perpetual swap` contract, on the contrast, does not have an expiry date thus removing the need to rollover. It trades much closer to the underlying Bitcoin price via a funding mechanism. On BitMEX, the swap holders must exchange fundings every $8$ hours between the long and short counter-parties. This create price pressure for the `swap price` to converge to the actual `Bitcoin price`.

For example, if swap price $>$ Bitcoin price, then the funding would be positive and therefore the long positions will need to pay funding to its short counter-parties. This creates pressures for the swap price to decrease and move towards the Bitcoin price.


# Strategy
The funding creates a great monetary incentive if you are holding the contract on the right side and we would like to see if we can capture the funding gain overtime with an algorithmic trading strategy. Since the funding is announced $8$ hours before the actual exchange happens, we have an $8$ hour window of entry after knowing that a profitable funding will occur. After we enter the contract and collect the funding, we then have another $8$ hour window for exiting (this assumes we only want to enter $1$ contract at any given time). We will try to look for optimal enter/exit time combinations and evaluate performances.

This is similar to the mean reversion strategy discussed by BitMEX's founder Arthur Hayes in his blog<sup>[[1]](#1)</sup><sup>[[2]](#2)</sup>. We are carrying this strategy further, analyzing enter and exit options at more granular level and proposing a more optimal execution strategy.


# Dependency
```python
import pytz
import time
import datetime
import requests
import numpy as np
import pandas as pd
from random import random
import statsmodels.api as sm
import matplotlib.pyplot as plt
from IPython.display import display, HTML, Image
from sklearn.linear_model import LinearRegression
from pandas.plotting import register_matplotlib_converters
register_matplotlib_converters()
```
```python
plt.rcParams['font.family'] = "serif"
plt.rcParams['font.serif'] = "DejaVu Serif"
plt.rcParams['figure.figsize'] = (12, 6)
plt.rcParams['figure.dpi'] = 400
plt.rcParams['lines.linewidth'] = 0.75
pd.set_option('max_row', 6)
```
```python
def disp(df, max_rows=6):
    return display(HTML(df.to_html(max_rows=max_rows, header=True).replace('<table border="1" class="dataframe">','<table>')))
```


# Data
We can retrieve historical funding rates and minutely swap price data from the BitMEX api.

```python
def get_funding():
    start_date = datetime.datetime(2016, 5, 14, 0, 0, 0, 0, tzinfo=pytz.utc)
    end_date   = datetime.datetime.now(tz=pytz.utc) - datetime.timedelta(days=14)

    endpoint = 'https://www.bitmex.com/api/v1/funding'
    payload  = {'count':'500', 'reverse':'false', 'symbol':'XBTUSD', 'startTime': start_date}
    response = requests.get(endpoint, params=payload)

    funding_rates_df = pd.DataFrame(response.json())
    funding_rates_df['timestamp'] = pd.to_datetime(funding_rates_df['timestamp'], utc=True)
    funding_rates_df.set_index('timestamp', drop=True, inplace=True)
    start_date = funding_rates_df.index[-1] + datetime.timedelta(hours=1)

    while start_date < end_date:
        time.sleep(random()) # requesting too frequently will cause error
        endpoint = 'https://www.bitmex.com/api/v1/funding'
        payload  = {'count':'500', 'reverse':'false', 'symbol':'XBTUSD', 'startTime': start_date}
        response = requests.get(endpoint, params=payload)

        funding_rates_df_tmp = pd.DataFrame(response.json())
        funding_rates_df_tmp['timestamp'] = pd.to_datetime(funding_rates_df_tmp['timestamp'], utc=True)
        funding_rates_df_tmp.set_index('timestamp', drop=True, inplace=True)
        start_date = funding_rates_df_tmp.index[-1] + datetime.timedelta(hours=1)

        funding_rates_df = funding_rates_df.append([funding_rates_df_tmp])

    funding_rates_df.to_csv('funding_rates_df.csv')
    return funding_rates_df

def get_swap():
    # start_date = datetime.datetime(2016, 5, 14, 0, 0, 0, 0, tzinfo=pytz.utc)
    # end_date   = datetime.datetime.now(tz=pytz.utc)

    start_date = datetime.datetime(2019, 1, 1, 0, 0, 0, 0, tzinfo=pytz.utc)
    end_date   = datetime.datetime(2019, 11, 14, 23, 59, 59, 0, tzinfo=pytz.utc)

    endpoint = 'https://www.bitmex.com/api/v1/trade/bucketed'
    payload  = {'count':'1000', 'reverse':'false',
                'symbol':'XBTUSD', 'startTime': start_date, 'binSize': '1m'}
    response = requests.get(endpoint, params=payload)
    print(response)
    swap_df = pd.DataFrame(response.json())
    swap_df['timestamp'] = pd.to_datetime(swap_df['timestamp'], utc=True)
    swap_df.set_index('timestamp', drop=True, inplace=True)
    start_date = swap_df.index[-1] + datetime.timedelta(hours=1)

    while start_date < end_date:
        try:
            time.sleep(random())
            endpoint = 'https://www.bitmex.com/api/v1/trade/bucketed'
            payload  = {'count':'1000', 'reverse':'false',
                        'symbol':'XBTUSD', 'startTime': start_date, 'binSize': '1m'}
            response = requests.get(endpoint, params=payload)

            swap_df_tmp = pd.DataFrame(response.json())
            swap_df_tmp['timestamp'] = pd.to_datetime(swap_df_tmp['timestamp'], utc=True)
            swap_df_tmp.set_index('timestamp', drop=True, inplace=True)
            start_date = swap_df_tmp.index[-1] + datetime.timedelta(hours=1)

            swap_df = swap_df.append([swap_df_tmp])
            print(start_date)
        except Exception as e:
            print(e)
            continue

    swap_df.to_csv("swap_df_1m_2019.csv")
    return swap_df_tmp
```


```python
swap = pd.read_csv("swap_df_1m.csv")
swap['timestamp'] = pd.to_datetime(swap['timestamp'], utc=True)
swap.set_index('timestamp', inplace=True)
swap.fillna(method='ffill', inplace=True)
swap.dropna(inplace=True)

funding = pd.read_csv("funding_rates_df.csv")
funding['timestamp'] = pd.to_datetime(funding['timestamp'], utc=True)
funding.set_index('timestamp', inplace=True)
funding = funding['fundingRate'].to_frame()
funding = funding.loc[funding.index >= '2016-06-05']

df = swap.join([funding])

# swap return by holding from funding time -30m to +1m
df['swapRet'] = df.swapPrice.shift(-300) / df.swapPrice.shift(30) - 1
df.dropna(inplace=True)
disp(df)
```


<table>
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>swapPrice</th>
      <th>fundingRate</th>
      <th>swapRet</th>
    </tr>
    <tr>
      <th>timestamp</th>
      <th></th>
      <th></th>
      <th></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>2016-06-05 04:00:00+00:00</th>
      <td>585.6001</td>
      <td>0.000242</td>
      <td>-0.002756</td>
    </tr>
    <tr>
      <th>2016-06-05 12:00:00+00:00</th>
      <td>581.3784</td>
      <td>0.000237</td>
      <td>-0.004034</td>
    </tr>
    <tr>
      <th>2016-06-05 20:00:00+00:00</th>
      <td>580.9900</td>
      <td>0.000234</td>
      <td>-0.000978</td>
    </tr>
    <tr>
      <th>...</th>
      <td>...</td>
      <td>...</td>
      <td>...</td>
    </tr>
    <tr>
      <th>2019-11-06 04:00:00+00:00</th>
      <td>9314.4560</td>
      <td>0.000100</td>
      <td>0.013475</td>
    </tr>
    <tr>
      <th>2019-11-06 12:00:00+00:00</th>
      <td>9395.8470</td>
      <td>0.000198</td>
      <td>-0.008921</td>
    </tr>
    <tr>
      <th>2019-11-06 20:00:00+00:00</th>
      <td>9301.4603</td>
      <td>0.000374</td>
      <td>0.002900</td>
    </tr>
  </tbody>
</table>


```python
colors = np.where(df.fundingRate >= 0, 'tab:green', 'tab:red')
fig, ax1 = plt.subplots()

ax1.plot(df.swapPrice, c='black', linewidth=0.3)
ax1.set_ylabel('swapPrice')
ax1.set_ylim(-22500, 22500)

ax2 = ax1.twinx()
ax2.scatter(df.index, df.fundingRate, c=colors, s=0.1)
ax2.set_ylabel('fundingRate')
ax2.set_ylim(-0.0075, 0.025)

plt.title("Swap Price vs Funding Rate")
plt.show()
```
![output_11_0.png](method-3/output_11_0.png)



# Analysis
Regress the funding rates to the swap return at different enter/exit time. Here we are trying to look for statistically significant (ideally, negative) correlation between the two. Since a negative correlation would imply additional gain from price change on top of the funding profit. We only consider entering a contract if the funding is outside twice of its 60-day historical rolling standard deviations.

```python
def filter_on_rolling_std(df, window, sigma_band, t1, t2, run_reg=False, show_summary=False, show_coef=True):
    df_sigma = df.copy()
    df_sigma['sigma'] = df_sigma.fundingRate.rolling(window).std()
    df_sigma = df_sigma.fillna(method = 'ffill').dropna()
    df_sigma = df_sigma.loc[(df_sigma.fundingRate > sigma_band * df_sigma.sigma) | (df_sigma.fundingRate < -sigma_band * df_sigma.sigma)]
    if run_reg:
        y = np.array(df_sigma['swapRet'])
        X = np.array(df_sigma[['fundingRate']])
        X = sm.add_constant(X)
        model = sm.OLS(y,X).fit()

        coef = model.params[1].round(4)
        pval = model.pvalues[0].round(4)
        if show_summary:
            print(model.summary())
        if show_coef:
            print('enter', t1, 'exit', t2, 'coef', coef, 'pval', pval)

    return df_sigma, coef, pval
```
```python
comp_exit = pd.DataFrame(columns=['exit time', 'coef', 'pval'])
t1 = -100

for i in np.arange(0, 481, 10):
    t2=i

    df = swap.join([funding])
    df['swapRet'] = df.swapPrice.shift(-t2) / df.swapPrice.shift(-t1) - 1
    df.dropna(inplace=True)
    df_sigma, coef, pval = filter_on_rolling_std(df, 180, 2, t1, t2, True, show_coef=False)
    comp_exit = comp_exit.append({'exit time': t2, 'coef': coef, 'pval': pval}, ignore_index=True)


comp_exit = comp_exit.set_index('exit time')
plt.plot(comp_exit)
plt.axhline(y=0.05, color='grey', linestyle='dashed')
plt.legend(comp_exit.columns, frameon=False)
plt.xlabel('Exit Time')
plt.xticks(np.arange(0, 481, step=60))
plt.show()
```
![png](method-3/output_13_0.png)


Here we observe that as exit time becomes longer, the coefficient becomes more negative and p-value of the coefficient indicates higher significance. Thus we would want to hold the swap position more than 360 minutes/6 hours. Next we look at the impact from entry time.

```python
comp_enter = pd.DataFrame(columns=['enter time', 'coef', 'pval'])
t1 = -60
t2 = 420

for i in np.arange(-120, 0, 1):
    t1=i

    df = swap.join([funding])
    df['swapRet'] = df.swapPrice.shift(-t2) / df.swapPrice.shift(-t1) - 1
    df.dropna(inplace=True)
    if t1 == -60:
        df_sigma, coef, pval = filter_on_rolling_std(df, 180, 2, t1, t2, True, show_summary=True, show_coef=False)
    else:
        df_sigma, coef, pval = filter_on_rolling_std(df, 180, 2, t1, t2, True, show_coef=False)
    comp_enter = comp_enter.append({'enter time': t1, 'coef': coef, 'pval': pval}, ignore_index=True)


comp_enter = comp_enter.set_index('enter time')
plt.plot(comp_enter)
plt.axhline(y=0.05, color='grey', linestyle='dashed')
plt.legend(comp_enter.columns, frameon=False)
plt.xlabel('Enter Time')
plt.xticks(np.arange(-120, 0, step=30))
plt.show()
```
![png](method-3/output_14_1.png)

Similar trends are observed in the entry times and that earlier the entry, the more profit it seems to imply from price changes. We show a summary of the regression at enter time$=-60$ minutes and exit time$=420$ minutes. There is  a moderate R-square of 0.039 and high significance in coefficient which suggest a mean reversion in price given that specific time window.

```
                                OLS Regression Results                            
    ==============================================================================
    Dep. Variable:                      y   R-squared:                       0.039
    Model:                            OLS   Adj. R-squared:                  0.036
    Method:                 Least Squares   F-statistic:                     10.46
    Date:                Thu, 05 Dec 2019   Prob (F-statistic):            0.00138
    Time:                        03:38:11   Log-Likelihood:                 552.01
    No. Observations:                 257   AIC:                            -1100.
    Df Residuals:                     255   BIC:                            -1093.
    Df Model:                           1                                         
    Covariance Type:            nonrobust                                         
    ==============================================================================
                     coef    std err          t      P>|t|      [0.025      0.975]
    ------------------------------------------------------------------------------
    const          0.0035      0.002      1.809      0.072      -0.000       0.007
    x1            -2.2357      0.691     -3.235      0.001      -3.597      -0.875
    ==============================================================================
    Omnibus:                       17.788   Durbin-Watson:                   2.247
    Prob(Omnibus):                  0.000   Jarque-Bera (JB):               54.546
    Skew:                           0.089   Prob(JB):                     1.43e-12
    Kurtosis:                       5.250   Cond. No.                         391.
    ==============================================================================

    Warnings:
    [1] Standard Errors assume that the covariance matrix of the errors is correctly specified.
```


# Strategy
Based on the research above, this strategy will enter into a swap agreement to collect funding at $t1= -1H$ and exit at $t2= +7H$. At $t2$, if the next funding does not fall outside of the 2-sigma band **AND** if we are in a position to collect the next funding, we will test two choices of
* holding for $1H$ more and exit after colllecting the funding
* exiting

We will test the impact of a 10bps fee + slippage on each trade.


```python
t1 = -60
t2 = 420
window = 180
sigma_band = 2
fee = 0.0010 # per two trades

df = swap.join([funding])
df['swapRet']   = df.swapPrice.shift(-t2) / df.swapPrice.shift(-t1) - 1
df['swapRet1H'] = df.swapPrice.shift(1) / df.swapPrice.shift(-t1) - 1
df.dropna(inplace=True)
df['sigma'] = df.fundingRate.rolling(window).std()
df.dropna(inplace=True)
df['pnl'] = np.where((df.fundingRate > sigma_band*df.sigma) \
                    | (df.fundingRate < -sigma_band*df.sigma), \
                    1 + np.abs(df.fundingRate) + \
                    df.swapRet * -np.sign(df.fundingRate), 1)

df['pnlOptimized'] = np.where((df.pnl != 1) & (df.pnl.shift(-1) == 1) \
                              & (np.sign(df.fundingRate) == np.sign(df.fundingRate.shift(-1))),
                              df.pnl + np.abs(df.fundingRate.shift(-1)) + \
                              df.swapRet1H.shift(-1) * -np.sign(df.fundingRate.shift(-1)), df.pnl)

df['pnlFee'] = np.where((df.pnl != 1) & (df.pnl.shift(1) == 1), df.pnl - fee, df.pnl) # enter fee
df['pnlFee'] = np.where((df.pnl != 1) & (df.pnl.shift(-1) == 1), df.pnlFee - fee, df.pnlFee) # exit fee
df['pnlFee'] = np.where((df.pnl != 1) & (df.pnl.shift(1) != 1) \
                        & (np.sign(df.fundingRate) != np.sign(df.fundingRate.shift(1))),
                        df.pnlFee - fee, df.pnlFee) # change position enter fee
df['pnlFee'] = np.where((df.pnl != 1) & (df.pnl.shift(-1) != 1) \
                        & (np.sign(df.fundingRate) != np.sign(df.fundingRate.shift(-1))),
                        df.pnlFee - fee, df.pnlFee) # change position exit fee
disp(df.iloc[289:293])
```


<table>
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>swapPrice</th>
      <th>fundingRate</th>
      <th>swapRet</th>
      <th>swapRet1H</th>
      <th>sigma</th>
      <th>pnl</th>
      <th>pnlOptimized</th>
      <th>pnlFee</th>
    </tr>
    <tr>
      <th>timestamp</th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
      <th></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>2016-11-16 20:00:00+00:00</th>
      <td>748.1800</td>
      <td>0.000264</td>
      <td>0.008467</td>
      <td>0.014128</td>
      <td>0.001042</td>
      <td>1.000000</td>
      <td>1.000000</td>
      <td>1.000000</td>
    </tr>
    <tr>
      <th>2016-11-17 04:00:00+00:00</th>
      <td>744.8734</td>
      <td>0.003750</td>
      <td>0.008865</td>
      <td>0.001431</td>
      <td>0.001066</td>
      <td>0.994885</td>
      <td>0.994885</td>
      <td>0.993885</td>
    </tr>
    <tr>
      <th>2016-11-17 20:00:00+00:00</th>
      <td>742.2400</td>
      <td>0.003140</td>
      <td>-0.007095</td>
      <td>-0.001269</td>
      <td>0.001081</td>
      <td>1.010235</td>
      <td>1.008677</td>
      <td>1.009235</td>
    </tr>
    <tr>
      <th>2016-11-18 04:00:00+00:00</th>
      <td>740.0665</td>
      <td>0.001242</td>
      <td>0.012663</td>
      <td>0.002800</td>
      <td>0.001080</td>
      <td>1.000000</td>
      <td>1.000000</td>
      <td>1.000000</td>
    </tr>
  </tbody>
</table>



```python
plt.plot(df.pnl.cumprod(), c='black')
plt.plot(df.pnlOptimized.cumprod(), c='tab:blue')
plt.plot(df.pnlFee.cumprod(), c='grey')
plt.legend(['PNL', 'PNL optimized', 'PNL with fee (not optimized)'])
plt.show()
```


![png](method-3/output_18_0.png)



```python
def backtest_metric(df, pnl_column, mdd_interval=180):
    pnl = round(df[pnl_column].cumprod()[-1], 4)
    spr = round(np.mean(df[pnl_column]-1) / np.std(df[pnl_column]-1) * np.sqrt(365 * 3), 4)
    mdd = round(np.min((df[pnl_column].cumprod().rolling(mdd_interval).min() \
                        - df[pnl_column].cumprod().shift(mdd_interval)) \
                        / df[pnl_column].cumprod().shift(mdd_interval)), 4)
    return pnl, spr, mdd
```


```python
result = pd.DataFrame(columns=['Strategy', 'P&L', 'Sharpe Ratio', 'Maximum Drawdown'])

pnl, spr, mdd = backtest_metric(df, 'pnl')
result = result.append({'Strategy': 'Baseline', 'P&L': pnl,
                        'Sharpe Ratio': spr, 'Maximum Drawdown': mdd}, ignore_index=True)

pnl, spr, mdd = backtest_metric(df, 'pnlOptimized')
result = result.append({'Strategy': 'Optimized', 'P&L': pnl,
                        'Sharpe Ratio': spr, 'Maximum Drawdown': mdd}, ignore_index=True)
disp(result)
```
<table>
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>Strategy</th>
      <th>P&amp;L</th>
      <th>Sharpe Ratio</th>
      <th>Maximum Drawdown</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>0</th>
      <td>Baseline</td>
      <td>5.5625</td>
      <td>2.2086</td>
      <td>-0.1438</td>
    </tr>
    <tr>
      <th>1</th>
      <td>Optimized</td>
      <td>6.7478</td>
      <td>2.3101</td>
      <td>-0.1221</td>
    </tr>
  </tbody>
</table>

<br />
We can see that this strategy does provide substantial P&L from the historical periods tested with relatively limited capital exposure. Fees would impact the gains slightly, and using an optimize approach would further improve the performance.

<br /><br /><br />

Reference:
> <span id="1">[1]</span>: XBTUSD Funding Mean Reversion Strategy, https://blog.bitmex.com/xbtusd-funding-mean-reversion-strategy/
> <span id="2">[2]</span>: Funding Mean Reversions 2018, https://blog.bitmex.com/funding-mean-reversions-2018/
