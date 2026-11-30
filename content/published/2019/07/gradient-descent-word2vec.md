---
title: "Gradient Descent and Word2Vec"
date: 2019-07-29
---

`Gradient Descent` is an optimization method used in neural network, where the weight parameters $\boldsymbol{w}$ are updated recursively by subtracting a small percentage $\alpha$ of the gradient of the loss function $\nabla \mathcal{L}$, in order to minimize the loss function.


$$ \boldsymbol{w}_i = \boldsymbol{w}_{i-1} - \alpha\nabla \mathcal{L}(\boldsymbol{w}_{i-1}) $$


# Gradient Descent
## Mathematics
Let's prove that the gradient descent method would lead to smaller losses after each step. Without loss of generality, we assume that the initial weight parameter $\boldsymbol{w}_0$ is a two dimensional vector, $(x_0, y_0)$.

Given a new vector $(x, y)$ that are close to $(x_0, y_0)$, the Taylor series expansion of the loss function $\mathcal{L}$ can be approximated by the first-order partial derivatives only:

$$\begin{align} \mathcal{L}(x, y) &= \mathcal{L}(x_0, y_0) + \dfrac{\partial\mathcal{L}(x_0, y_0)}{\partial x}(x - x_0) + \dfrac{\partial\mathcal{L}(x_0, y_0)}{\partial y}(y - y_0) \\
&= \mathcal{L}(x_0, y_0) + \nabla \mathcal{L}(x_0, y_0) \cdot (\Delta x, \Delta y) \end{align}$$

Since we would like to find $x$ and $y$ that minimize $\mathcal{L}(x, y)$, which is the same as minimizing the dot product above, with the constraint that $(x, y)$ having close Eulidean distance to $(x_0, y_0)$ in order to satisfy the Taylor approximation.

$$ |(\Delta x, \Delta y)| \leq \epsilon$$

To achieve this we select the vector $(x, y)$ such that:

$$ (\Delta x, \Delta y) = - \alpha \nabla \mathcal{L}(x_0, y_0) \text{, or simply} \\
(x, y) = (x_0 - \alpha\cdot\dfrac{\partial\mathcal{L}(x_0, y_0)}{\partial x}, y_0 - \alpha\cdot\dfrac{\partial\mathcal{L}(x_0, y_0)}{\partial y})$$

Given an $\epsilon$, we choose $\alpha$ such that the above constraint is satisfied. We first maximize the dot product by choosing $(\Delta x, \Delta y)$ that are parallel to the $\nabla \mathcal{L}(x_0, y_0)$, and then add on the negative coefficient $- \alpha$ to turn the maximum into a minimum. We therefore have proved that $\mathcal{L}(x, y)$ will descend at each iteration provided that the loss function is differentiable and a sufficiently small $\alpha$ is used.


## Example
Let's say we have a training set of 4 that maps three binary features to a binary response.  
$$\begin{bmatrix}
    0 & 0 & 1 \\
    1 & 1 & 1 \\
    1 & 0 & 1 \\
    0 & 1 & 1
\end{bmatrix} \rightarrow \begin{bmatrix}
    0 \\
    1 \\
    1 \\
    0 \\
\end{bmatrix}$$


We first observe that the first feature has a 100% correlation with the response and can reasonably be used for future predictions. Now we construct a neural network to see if it can capture this relationship. First create a neural network class and randomly initialize three weights between $-1$ and $1$ for each feature.

```py
import numpy as np
class NeuralNetwork():
    def __init__(self):
        np.random.seed(1)
        self.weights = 2 * np.random.random((3, 1)) - 1
```

Define the `sigmoid` activation function $\sigma$:

$$ \hat{y} = \sigma(wx) = \dfrac{1}{1 + e^{-wx}} $$

```py
def sigmoid(self, x):
    return 1 / (1 + np.exp(-x))
```

Define the loss function as the mean square error:

$$ \mathcal{L}(w) = (\hat{y} - y)^2 $$

Calculate the gradient w.r.t. weights $w$:

$$ \dfrac{\partial \mathcal{L}(w)}{\partial w} = 2(\hat{y} - y)\dfrac{\partial \hat{y}}{\partial w} = 2(\hat{y} - y) \ \hat{y}(1-\hat{y})\cdot x^T $$

```py
def gradient(self, x, y, y_hat):
    return np.dot(x.T, (2 * (y_hat - y) * (y_hat * (1 - y_hat))))
```

Forward and backward propogation.
```py
def forward_propogation(self, x):
    x = inputs.astype(float)
    return self.sigmoid(np.dot(x, self.weights))


def backward_propogation(self, x, y, alpha=1, iterations=10000):
    for i in range(iterations):
        y_hat = self.forward_propogation(x)
        self.weights -= alpha * self.gradient(x, y, y_hat)
```

Testing our initial hypothesis.
```py
if __name__ == "__main__":
    nn = NeuralNetwork()
    print('\nrandom synoptic weights')
    print(nn.weights)

    x = np.array([[0, 0, 1],
                  [1, 1, 1],
                  [1, 0, 1],
                  [0, 1, 1]])

    y = np.array([[0, 1, 1, 0]]).T
    nn.backward_propogation(x, y)

    print('\nweights after training')
    print(nn.weights)

    outputs = nn.forward_propogation(x)
    print('\noutput after training')
    print(outputs)
```
```py
random synoptic weights
[[-0.16595599]
 [ 0.44064899]
 [-0.99977125]]

weights after training
[[10.38061249]
 [-0.20642264]
 [-4.98461681]]

output after training
[[0.0067959 ]
 [0.99445652]
 [0.99548577]
 [0.00553541]]
```

We can see that the neural network learns to put substantial weights on the first feature and makes very accurate predictions in-sample with $10,000$ iterations.


# Word2Vec
The `Word2Vec` is an iteration based `Natural Language Proceessing` (NLP) framework for learning word vectors, developed by Thomas Mikolov. For each word position $t$ in a large corpus of text $T$ we define a fixed window size $m$ and the likelihood function $L(\theta)$:

$$ L(\theta) = \prod_{t=1}^T\prod_{j\in[-m, m] \neq 0} p(w_{t+j}|w_t;\theta)$$

We define the `objective function` $J(\theta)$ as the average negative log-likelihood:

$$ J(\theta) = -\dfrac{1}{T}\log L(\theta) = -\dfrac{1}{T}\sum_{t=1}^T\sum_{j\in [-m, m]\neq 0} \log p(w_{t+j}|w_t;\theta)$$

Say a word $w_1$ is more likely to appear together with $w_2$ than $w_3$, we want to define a probability measure $p$ such that:

$$ p(w_2|w_1) > p(w_3|w_1) $$

We achieve this by creating two word vectors $\textbf{v}_w$ (center) and $\textbf{u}_w$ (outside) for each word $w$ and using the dot product to represent the similarity of two words. The we use the `softmax` function to transform the dot products into a probability measure. Note that a softmax function amplifies probabilities for the largest values while still assign some probabilities to smaller values.

$$ p(w_o|w_c) = \text{softmax}(\textbf{u}_{o}^T\textbf{v}_{c}) = \dfrac{\exp(\textbf{u}_{o}^T\textbf{v}_{c})}{\sum_{w\in\mathcal{W}}  \exp(\textbf{u}_{w}^T\textbf{v}_{c})}  $$


## Gradient Calculation
We can now derive the gradient of the objective function. First look at $\partial J(\theta)/\partial \textbf{v}_c$:

$$\begin{align}
\dfrac{\partial J(\theta)}{\partial \textbf{v}_c} &= -\dfrac{1}{T}\sum_{t=1}^T\sum_{j\in [-m, m]\neq 0} \dfrac{\partial}{\partial \textbf{v}_c}\log \dfrac{\exp(\textbf{u}_{o}^T\textbf{v}_{c})}{\sum_{w\in\mathcal{W}}  \exp(\textbf{u}_{w}^T\textbf{v}_{c})}
\end{align}$$

Looking at the derivative inside the double summation and use the fact that:

$$ \dfrac{\partial \textbf{x}^T\textbf{a}}{\partial \textbf{x}} = \dfrac{\partial \textbf{a}^T\textbf{x}}{\partial \textbf{x}} = a $$

Therefore,

$$\begin{align}
\dfrac{\partial J(t, j, \theta)}{\partial \textbf{v}_c} &= \dfrac{\partial}{\partial \textbf{v}_c}\log \dfrac{\exp(\textbf{u}_{o}^T\textbf{v}_{c})}{\sum_{w\in\mathcal{W}}  \exp(\textbf{u}_{w}^T\textbf{v}_{c})} \\
&= \textbf{u}_o - \sum_{w\in\mathcal{W}} p(w|w_c)\textbf{u}_w \\
\end{align}$$

Computing the other derivative w.r.t. $\textbf{u}_o$

$$\begin{align}
\dfrac{\partial J(t, j, \theta)}{\partial \textbf{u}_o} &= \dfrac{\partial}{\partial \textbf{u}_o}\log \dfrac{\exp(\textbf{u}_{o}^T\textbf{v}_{c})}{\sum_{w\in\mathcal{W}}  \exp(\textbf{u}_{w}^T\textbf{v}_{c})} \\
&= \textbf{v}_c [1-  \dfrac{1}{\sum_{w\in\mathcal{W}}  \exp(\textbf{u}_{w}^T\textbf{v}_{c})}] \\
\end{align}$$

We used two vector for each word such that the optimization is easier. Eventually we average the two vectors for a given word. We can now use `gradient descent` to update the model parameters $\theta$.

$$ \theta_{new} = \theta_{old} + \alpha \nabla_\theta J(\theta) $$

Since $\nabla_\theta J(\theta)$ can be expensive to calculate for the entire corpus of text, we use `stochastic gradient descent` which updates $\theta$ with randomly selected samples of text.  


## Example
***requests*** Requests is a library for making HTTP requests in Python. `HTTP` functions as a `request–response protocol` in the client–server computing model. A web browser, for example, may be the client and an application running on a computer hosting a website may be the server.
* The client submits an HTTP request message to the server.
* The server, which provides resources such as HTML files and other content, or performs other functions on behalf of the client, returns a response message to the client. The response contains completion status information about the request and may also contain requested content in its message body.

A `Uniform Resource Locator` (URL) is a reference to a web resource, typically includes a protocol (http), a hostname (www.website.com), and a file name (index.html).

***bs4*** Beautiful Soup is a Python library for pulling data out of HTML and XML files, and it can work with a `parser` to provide functionality of navigating, searching, and modifying the parse tree. Both HTML and XML are markup languages designed for storing and transporting data.

***re*** Provides regular expression matching operations.

***nltk*** The Natural Language Toolkit is a Python platform for working with human language data. It provides interfaces to lexical resources as well as a suite of text processing libraries.

***gensim*** Gensim is an open-source library for unsupervised topic modeling and natural language processing, using modern statistical machine learning.

```py
import requests
import bs4
import re
import nltk
from nltk.corpus import stopwords
from gensim.models import Word2Vec

url      = 'https://en.wikipedia.org/wiki/Python_(programming_language)'
response = requests.get(url).content
soup     = bs4.BeautifulSoup(response, "lxml").find_all('p')
raw_data = "".join([s.text for s in soup])
```

Perform data cleaning and retain only key words from the parsed data.
```py
data  = raw_data.lower()
data  = re.sub('[^a-zA-Z]', ' ', data)
data  = re.sub(r'\s+', ' ', data)
words = [nltk.word_tokenize(sentence) for sentence in nltk.sent_tokenize(data)]
words = [[w for w in words[i] if w not in stopwords.words('english')] for i in range(len(words))]
```

Train Word2Vec model.
```py
model = Word2Vec(words, min_count=2)
```

View the word vector for the word 'python':
```py
model.wv['python']
```
```py
array([ 0.00272543,  0.00044483, -0.002916  , -0.00091269, -0.0028646 ,
        0.00312438, -0.00202833,  0.00418179,  0.00512605,  0.00398485,
        0.00383619, -0.00527396,  0.00136241,  0.00048289,  0.00393969,
        0.00363039,  0.00516506,  0.00065952,  0.00279527, -0.00289068,
       -0.0002257 , -0.00423192,  0.00389712,  0.00435556, -0.00169954,
        0.00372895, -0.00204547,  0.00031502, -0.000558  ,  0.00302919,
       -0.00329071, -0.00445723, -0.00090491, -0.00073062,  0.0055988 ,
       -0.00180256, -0.00032414,  0.00129002, -0.00077443, -0.00511642,
        0.00082947,  0.00207873,  0.00064075,  0.00320432,  0.00252466,
        0.00165025,  0.00274325,  0.00557919,  0.00422611, -0.00348751,
        0.00488516,  0.00238723, -0.0034958 ,  0.00119023, -0.0009317 ,
       -0.00051728, -0.00448227, -0.00145251,  0.00098566, -0.00352017,
       -0.00017685,  0.00388307,  0.00305843, -0.00614224,  0.00319819,
       -0.0038121 ,  0.00025529, -0.00525783, -0.00364403,  0.00531866,
       -0.00040134,  0.00509736, -0.00279795, -0.00520586,  0.00088609,
       -0.00209225,  0.00341286,  0.00403736, -0.00360165, -0.0025662 ,
       -0.00442059, -0.00286324, -0.00441705, -0.00248354, -0.00311305,
       -0.0017566 , -0.00094437,  0.00274204, -0.00165205, -0.00576063,
       -0.00485601,  0.00124242, -0.00536304, -0.00042135, -0.00091981,
        0.00247618, -0.0041995 , -0.00123214, -0.00465355,  0.00184935],
      dtype=float32)
```

View words that are most similar to 'python':
```py
model.wv.most_similar('python')
```
```py
[('revision', 0.3588007390499115),
 ('system', 0.35286271572113037),
 ('feature', 0.33182504773139954),
 ('integer', 0.3286311626434326),
 ('systems', 0.3157789707183838),
 ('x', 0.3120567798614502),
 ('numbers', 0.30488497018814087),
 ('supports', 0.29797300696372986),
 ('language', 0.28043025732040405),
 ('major', 0.2673966884613037)]
```

Some other resources: [stackabuse](https://stackabuse.com/implementing-word2vec-with-gensim-library-in-python/), [skymind](https://skymind.ai/wiki/word2vec#foreign) and [google code](https://code.google.com/archive/p/word2vec/)

<br /><br /><br />


Reference:

* [Deep Learning for Natural Language Processing](http://web.stanford.edu/class/cs224n/), Standford University
