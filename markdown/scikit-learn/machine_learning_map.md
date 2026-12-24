<!-- 원문: https://scikit-learn.org/stable/machine_learning_map.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 14. 알맞은 추정기 선택하기

머신러닝 문제를 해결할 때 가장 어려운 부분은 작업에 알맞은 추정기를 찾는 것인 경우가 많습니다. 추정기마다 적합한 데이터의 유형과 문제가 다릅니다.

아래 흐름도는 데이터에 어떤 추정기를 시도할지와 관련해 문제에 접근하는 방법에 대한 대략적인 길잡이를 제공하기 위한 것입니다. 아래 차트에서 추정기를 클릭하면 해당 문서를 볼 수 있습니다. **Try next** 주황색 화살표는 “이 추정기가 원하는 결과를 달성하지 못하면 화살표를 따라가 다음 추정기를 시도하세요”로 읽습니다. 스크롤 휠로 확대하고 축소하며, 클릭하고 드래그해 이동하세요. 차트를 다운로드할 수도 있습니다: [`ml_map.svg`](../../scikit-learn/_downloads/b82bf6cd7438a351f19fac60fbc0d927/ml_map.svg).

**START**

START

>50

samples

>50...

get

more

data

get...

NO

NO

predicting a

category

predicting...

YES

YES

do you have

labeled

data

do you hav...

YES

YES

predicting a

quantity

predicting...

NO

NO

just

looking

just...

NO

NO

predicting

structure

predicting...

NO

NO

tough

luck

tough...

<100K

samples

<100K...

YES

YESSGD

Classifier

SGD...

NO

NOLinear

SVC

Linear...

YES

YES

text

data

text...Kernel

Approximation

Kernel...KNeighbors

Classifier

KNeighbors...

NO

NOSVC

SVCEnsemble

Classifiers

Ensemble...Naive

Bayes

Naive...

YES

YES

classification

classification

number of

categories

known

number of...

NO

NO

<10K

samples

<10K...

<10K

samples

<10K...

NO

NO

NO

NO

YES

YESMeanShift

MeanShiftVBGMM

VBGMM

YES

YESMiniBatch

KMeans

MiniBatch...

NO

NO

clustering

clusteringKMeans

KMeans

YES

YESSpectral

Clustering

Spectral...GMM

GMM

<100K

samples

<100K...

YES

YES

few features

should be

important

few features...

YES

YESSGD

Regressor

SGD...

NO

NOLasso

LassoElasticNet

ElasticNet

YES

YESRidgeRegression

RidgeRegressionSVR(kernel="linear")

SVR(kernel="linea...

NO

NOSVR(kernel="rbf")

SVR(kernel="rbf...Ensemble

Regressors

Ensemble...

regression

regressionRandomized

PCA

Randomized...

YES

YES

<10K

samples

<10K...Kernel

Approximation

Kernel...

NO

NOIsoMap

IsoMapSpectral

Embedding

Spectral...

YES

YESLLE

LLE

dimensionality

reduction

dimensionality...

scikit-learn

algorithm cheat sheet

scikit-learn...

TRY

NEXT

TRY...

TRY

NEXT

TRY...

TRY

NEXT

TRY...

TRY

NEXT

TRY...

TRY

NEXT

TRY...

TRY

NEXT

TRY...

TRY

NEXT

TRY...Text is not SVG - cannot display
