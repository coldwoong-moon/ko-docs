<!-- 원문: https://scikit-learn.org/stable/datasets/toy_dataset.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 9.1. 토이 데이터셋

scikit-learn에는 외부 웹사이트에서 파일을 다운로드할 필요가 없는 작은 표준 데이터셋이 몇 개 포함되어 있습니다.

다음 함수를 사용해 불러올 수 있습니다.

|  |  |
| --- | --- |
| [`load_iris`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_iris.html#sklearn.datasets.load_iris "(sklref에서)")(*[, return_X_y, as_frame]) | iris 데이터셋을 불러와 반환합니다(분류). |
| [`load_diabetes`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_diabetes.html#sklearn.datasets.load_diabetes "(sklref에서)")(*[, return_X_y, as_frame, scaled]) | diabetes 데이터셋을 불러와 반환합니다(회귀). |
| [`load_digits`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_digits.html#sklearn.datasets.load_digits "(sklref에서)")(*[, n_class, return_X_y, as_frame]) | digits 데이터셋을 불러와 반환합니다(분류). |
| [`load_linnerud`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_linnerud.html#sklearn.datasets.load_linnerud "(sklref에서)")(*[, return_X_y, as_frame]) | 신체 운동 Linnerud 데이터셋을 불러와 반환합니다. |
| [`load_wine`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_wine.html#sklearn.datasets.load_wine "(sklref에서)")(*[, return_X_y, as_frame]) | wine 데이터셋을 불러와 반환합니다(분류). |
| [`load_breast_cancer`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_breast_cancer.html#sklearn.datasets.load_breast_cancer "(sklref에서)")(*[, return_X_y, as_frame]) | 위스콘신 유방암 데이터셋을 불러와 반환합니다(분류). |

이 데이터셋들은 scikit-learn에 구현된 다양한 알고리즘의 동작을 빠르게 보여 주는 데 유용합니다. 하지만 실제 머신러닝 작업을 대표하기에는 너무 작은 경우가 많습니다.

## 9.1.1. 붓꽃 데이터셋

**데이터셋 특징:**

**인스턴스 수:**
  150개(세 클래스에 각각 50개)

**속성 수:**
  수치형 예측 속성 4개와 클래스

**속성 정보:**
  - 꽃받침 길이(cm)
  - 꽃받침 너비(cm)
  - 꽃잎 길이(cm)
  - 꽃잎 너비(cm)
  - **클래스:**
      - Iris-Setosa
      - Iris-Versicolour
      - Iris-Virginica

**요약 통계:**

|  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- |
| 꽃받침 길이: | 4.3 | 7.9 | 5.84 | 0.83 | 0.7826 |
| 꽃받침 너비: | 2.0 | 4.4 | 3.05 | 0.43 | -0.4194 |
| 꽃잎 길이: | 1.0 | 6.9 | 3.76 | 1.76 | 0.9490(높음!) |
| 꽃잎 너비: | 0.1 | 2.5 | 1.20 | 0.76 | 0.9565(높음!) |

**결측 속성값:**
  없음

**클래스 분포:**
  클래스 3개에 각각 33.3%.

**만든 사람:**
  R.A. Fisher

**기증자:**
  Michael Marshall ([MARSHALL%PLU@io.arc.nasa.gov](mailto:MARSHALL%PLU%40io.arc.nasa.gov))

**날짜:**
  1988년 7월

R.A. Fisher 경이 처음 사용한 유명한 Iris 데이터베이스입니다. 데이터셋은 Fisher의 논문에서 가져왔습니다. R에 있는 것과 같지만, 잘못된 데이터 포인트가 두 개 있는 UCI 머신러닝 저장소의 것과는 다르다는 점에 유의하세요.

이는 아마 패턴 인식 문헌에서 가장 잘 알려진 데이터베이스일 것입니다. Fisher의 논문은 이 분야의 고전이며 오늘날까지도 자주 인용됩니다. (예를 들어 Duda & Hart를 참고하세요.) 데이터셋에는 각각 인스턴스가 50개인 클래스 3개가 들어 있으며, 각 클래스는 붓꽃의 한 종류를 가리킵니다. 한 클래스는 다른 2개와 선형으로 분리할 수 있지만, 나머지 둘은 서로 선형으로 분리할 수 없습니다.

참고 문헌

- Fisher, R.A. “The use of multiple measurements in taxonomic problems”
  Annual Eugenics, 7, Part II, 179-188 (1936); also in “Contributions to
  Mathematical Statistics” (John Wiley, NY, 1950).
- Duda, R.O., & Hart, P.E. (1973) Pattern Classification and Scene Analysis. (Q327.D83) John Wiley & Sons. ISBN 0-471-22361-1. See page 218.
- Dasarathy, B.V. (1980) “Nosing Around the Neighborhood: A New System Structure and Classification Rule for Recognition in Partially Exposed Environments”. IEEE Transactions on Pattern Analysis and Machine Intelligence, Vol. PAMI-2, No. 1, 67-71.
- Gates, G.W. (1972) “The Reduced Nearest Neighbor Rule”. IEEE Transactions on Information Theory, May 1972, 431-433.
- 다음도 참고하세요: 1988 MLC Proceedings, 54-64. Cheeseman et al의 AUTOCLASS II 개념적 군집화 시스템은 데이터에서 클래스 3개를 찾습니다.
- 그 밖에도 매우 많습니다 …

## 9.1.2. 당뇨병 데이터셋

당뇨병 환자 n = 442명 각각에 대해 나이, 성별, 체질량 지수, 평균 혈압, 여섯 가지 혈청 측정값이라는 열 개의 기준 변수와, 관심 있는 반응인 기준 시점에서 1년 뒤 질병 진행의 정량적 척도를 얻었습니다.

**데이터셋 특징:**

**인스턴스 수:**
  442

**속성 수:**
  처음 열 10개는 수치형 예측값입니다

**타깃:**
  열 11은 기준 시점에서 1년 뒤 질병 진행의 정량적 척도입니다

**속성 정보:**
  - age 나이(년)
  - sex 성별
  - bmi 체질량 지수
  - bp 평균 혈압
  - s1 tc, 총 혈청 콜레스테롤
  - s2 ldl, 저밀도 지질단백질
  - s3 hdl, 고밀도 지질단백질
  - s4 tch, 총 콜레스테롤 / HDL
  - s5 ltg, 아마도 혈청 중성지방 수치의 로그
  - s6 glu, 혈당 수치

참고: 이 특성 변수 10개는 각각 평균을 중심으로 이동하고 표준 편차에 `n_samples`의 제곱근을 곱한 값으로 스케일링되었습니다(즉 각 열의 제곱합은 1입니다).

출처 URL: <https://www4.stat.ncsu.edu/~boos/var.select/diabetes.html>

자세한 내용은 다음을 참고하세요: Bradley Efron, Trevor Hastie, Iain Johnstone and Robert Tibshirani (2004) “Least Angle Regression,” Annals of Statistics (with discussion), 407-499. (<https://web.stanford.edu/~hastie/Papers/LARS/LeastAngle_2002.pdf>)

## 9.1.3. 손글씨 숫자의 광학 인식 데이터셋

**데이터셋 특징:**

**인스턴스 수:**
  1797

**속성 수:**
  64

**속성 정보:**
  0..16 범위의 정수 픽셀로 이루어진 8x8 이미지.

**결측 속성값:**
  없음

**만든 사람:**
  5. Alpaydin (alpaydin ‘@’ boun.edu.tr)

**날짜:**
  1998년 7월

이는 UCI ML 손글씨 숫자 데이터셋의 테스트 세트 사본입니다 <https://archive.ics.uci.edu/ml/datasets/Optical+Recognition+of+Handwritten+Digits>

데이터셋에는 손글씨 숫자의 이미지가 들어 있습니다. 클래스는 10개이며 각 클래스는 숫자 하나를 가리킵니다.

NIST가 제공한 전처리 프로그램을 사용해 미리 인쇄된 양식에서 손글씨 숫자의 정규화된 비트맵을 추출했습니다. 전체 43명 중 30명은 훈련 세트에, 나머지 13명은 테스트 세트에 기여했습니다. 32x32 비트맵을 겹치지 않는 4x4 블록으로 나누고 각 블록에서 켜진 픽셀의 수를 셉니다. 이렇게 하면 각 요소가 0..16 범위의 정수인 8x8 입력 행렬이 생성됩니다. 이는 차원 수를 줄이고 작은 왜곡에 대한 불변성을 제공합니다.

NIST 전처리 루틴에 관한 정보는 다음을 참고하세요: M. D. Garris, J. L. Blue, G. T. Candela, D. L. Dimmick, J. Geist, P. J. Grother, S. A. Janet, and C. L. Wilson, NIST Form-Based Handprint Recognition System, NISTIR 5469, 1994.

참고 문헌

- C. Kaynak (1995) Methods of Combining Multiple Classifiers and Their
  Applications to Handwritten Digit Recognition, MSc Thesis, Institute of
  Graduate Studies in Science and Engineering, Bogazici University.
- 5. Alpaydin, C. Kaynak (1998) Cascading Classifiers, Kybernetika.
- Ken Tang and Ponnuthurai N. Suganthan and Xi Yao and A. Kai Qin.
  Linear dimensionalityreduction using relevance weighted LDA. School of
  Electrical and Electronic Engineering Nanyang Technological University.
  2005.
- Claudio Gentile. A New Approximate Maximal Margin Classification
  Algorithm. NIPS. 2000.

## 9.1.4. Linnerrud 데이터셋

**데이터셋 특징:**

**인스턴스 수:**
  20

**속성 수:**
  3

**결측 속성값:**
  없음

Linnerud 데이터셋은 다중 출력 회귀 데이터셋입니다. 피트니스 클럽의 중년 남성 스무 명에게서 수집한 운동 변수(데이터) 세 개와 생리학적 변수(타깃) 세 개로 이루어져 있습니다.

- ***physiological* - 생리학적 변수 3개에 대한 관측값 20개가 들어 있는 CSV:**
    체중(Weight), 허리둘레(Waist), 맥박(Pulse).
- ***exercise* - 운동 변수 3개에 대한 관측값 20개가 들어 있는 CSV:**
    턱걸이(Chins), 윗몸일으키기(Situps), 점프(Jumps).

참고 문헌

- Tenenhaus, M. (1998). La regression PLS: theorie et pratique. Paris:
  Editions Technic.

## 9.1.5. 와인 인식 데이터셋

**데이터셋 특징:**

**인스턴스 수:**
  178

**속성 수:**
  수치형 예측 속성 13개와 클래스

**속성 정보:**
  - 알코올(Alcohol)
  - 말산(Malic acid)
  - 회분(Ash)
  - 회분의 알칼리도(Alcalinity of ash)
  - 마그네슘(Magnesium)
  - 총 페놀(Total phenols)
  - 플라바노이드(Flavanoids)
  - 비플라바노이드 페놀(Nonflavanoid phenols)
  - 프로안토시아닌(Proanthocyanins)
  - 색 강도(Color intensity)
  - 색조(Hue)
  - 희석한 와인의 OD280/OD315(OD280/OD315 of diluted wines)
  - 프롤린(Proline)
  - **클래스:**
      - class_0
      - class_1
      - class_2

**요약 통계:**

|  |  |  |  |  |
| --- | --- | --- | --- | --- |
| 알코올: | 11.0 | 14.8 | 13.0 | 0.8 |
| 말산: | 0.74 | 5.80 | 2.34 | 1.12 |
| 회분: | 1.36 | 3.23 | 2.36 | 0.27 |
| 회분의 알칼리도: | 10.6 | 30.0 | 19.5 | 3.3 |
| 마그네슘: | 70.0 | 162.0 | 99.7 | 14.3 |
| 총 페놀: | 0.98 | 3.88 | 2.29 | 0.63 |
| 플라바노이드: | 0.34 | 5.08 | 2.03 | 1.00 |
| 비플라바노이드 페놀: | 0.13 | 0.66 | 0.36 | 0.12 |
| 프로안토시아닌: | 0.41 | 3.58 | 1.59 | 0.57 |
| 색 강도: | 1.3 | 13.0 | 5.1 | 2.3 |
| 색조: | 0.48 | 1.71 | 0.96 | 0.23 |
| 희석한 와인의 OD280/OD315: | 1.27 | 4.00 | 2.61 | 0.71 |
| 프롤린: | 278 | 1680 | 746 | 315 |

**결측 속성값:**
  없음

**클래스 분포:**
  class_0 (59), class_1 (71), class_2 (48)

**만든 사람:**
  R.A. Fisher

**기증자:**
  Michael Marshall ([MARSHALL%PLU@io.arc.nasa.gov](mailto:MARSHALL%PLU%40io.arc.nasa.gov))

**날짜:**
  1988년 7월

이는 UCI ML 와인 인식 데이터셋의 사본입니다. <https://archive.ics.uci.edu/ml/machine-learning-databases/wine/wine.data>

이 데이터는 이탈리아의 같은 지역에서 서로 다른 세 재배자가 재배한 와인을 화학 분석한 결과입니다. 세 종류의 와인에서 발견된 서로 다른 성분에 대한 열세 가지 측정값이 있습니다.

원 소유자:

Forina, M. et al, PARVUS -
An Extendable Package of Programs for Data Exploration, Classification and Correlation.
Institute of Pharmaceutical and Food Analysis and Technologies,
Via Brigata Salerno, 16147 Genoa, Italy.

인용:

Lichman, M. (2013). UCI Machine Learning Repository
[<https://archive.ics.uci.edu/ml>]. Irvine, CA: University of California,
School of Information and Computer Science.

참고 문헌

(1) S. Aeberhard, D. Coomans and O. de Vel,
Comparison of Classifiers in High Dimensional Settings,
Tech. Rep. no. 92-02, (1992), Dept. of Computer Science and Dept. of
Mathematics and Statistics, James Cook University of North Queensland.
(Also submitted to Technometrics).

이 데이터는 다양한 분류기를 비교하기 위해 다른 많은 데이터와 함께 사용되었습니다. 클래스는 분리할 수 있지만 RDA만 100% 올바른 분류를 달성했습니다. (RDA : 100%, QDA 99.4%, LDA 98.9%, 1NN 96.1%(z 변환된 데이터)) (모든 결과는 LOO 기법을 사용한 것입니다)

(2) S. Aeberhard, D. Coomans and O. de Vel,
“THE CLASSIFICATION PERFORMANCE OF RDA”
Tech. Rep. no. 92-01, (1992), Dept. of Computer Science and Dept. of
Mathematics and Statistics, James Cook University of North Queensland.
(Also submitted to Journal of Chemometrics).

## 9.1.6. 위스콘신 유방암(진단) 데이터셋

**데이터셋 특징:**

**인스턴스 수:**
  569

**속성 수:**
  수치형 예측 속성 30개와 클래스

**속성 정보:**
  - 반지름(중심에서 둘레 위의 점까지 거리의 평균)
  - 질감(회색조 값의 표준 편차)
  - 둘레
  - 면적
  - 매끄러움(반지름 길이의 국소적 변동)
  - 조밀도(둘레^2 / 면적 - 1.0)
  - 오목함(윤곽에서 오목한 부분의 심한 정도)
  - 오목점(윤곽에서 오목한 부분의 수)
  - 대칭성
  - 프랙털 차원(“해안선 근사” - 1)

  각 이미지에 대해 이 특성들의 평균, 표준 오차, “최악” 또는 최댓값(가장 나쁜/큰 값 세 개의 평균)을 계산해 특성 30개를 얻었습니다. 예를 들어 필드 0은 평균 반지름, 필드 10은 반지름 표준 오차, 필드 20은 최악의 반지름입니다.

  - **클래스:**
      - WDBC-Malignant(악성)
      - WDBC-Benign(양성)

**요약 통계:**

|  |  |  |
| --- | --- | --- |
| 반지름(평균): | 6.981 | 28.11 |
| 질감(평균): | 9.71 | 39.28 |
| 둘레(평균): | 43.79 | 188.5 |
| 면적(평균): | 143.5 | 2501.0 |
| 매끄러움(평균): | 0.053 | 0.163 |
| 조밀도(평균): | 0.019 | 0.345 |
| 오목함(평균): | 0.0 | 0.427 |
| 오목점(평균): | 0.0 | 0.201 |
| 대칭성(평균): | 0.106 | 0.304 |
| 프랙털 차원(평균): | 0.05 | 0.097 |
| 반지름(표준 오차): | 0.112 | 2.873 |
| 질감(표준 오차): | 0.36 | 4.885 |
| 둘레(표준 오차): | 0.757 | 21.98 |
| 면적(표준 오차): | 6.802 | 542.2 |
| 매끄러움(표준 오차): | 0.002 | 0.031 |
| 조밀도(표준 오차): | 0.002 | 0.135 |
| 오목함(표준 오차): | 0.0 | 0.396 |
| 오목점(표준 오차): | 0.0 | 0.053 |
| 대칭성(표준 오차): | 0.008 | 0.079 |
| 프랙털 차원(표준 오차): | 0.001 | 0.03 |
| 반지름(최악): | 7.93 | 36.04 |
| 질감(최악): | 12.02 | 49.54 |
| 둘레(최악): | 50.41 | 251.2 |
| 면적(최악): | 185.2 | 4254.0 |
| 매끄러움(최악): | 0.071 | 0.223 |
| 조밀도(최악): | 0.027 | 1.058 |
| 오목함(최악): | 0.0 | 1.252 |
| 오목점(최악): | 0.0 | 0.291 |
| 대칭성(최악): | 0.156 | 0.664 |
| 프랙털 차원(최악): | 0.055 | 0.208 |

**결측 속성값:**
  없음

**클래스 분포:**
  212 - Malignant(악성), 357 - Benign(양성)

**만든 사람:**
  Dr. William H. Wolberg, W. Nick Street, Olvi L. Mangasarian

**기증자:**
  Nick Street

**날짜:**
  1995년 11월

이는 UCI ML 위스콘신 유방암(진단) 데이터셋의 사본입니다. <https://goo.gl/U2Uwz2>

특성은 유방 종괴의 세침 흡인(FNA)을 디지털화한 이미지에서 계산합니다. 이미지에 있는 세포핵의 특징을 기술합니다.

위에서 설명한 분리 평면은 선형 계획법을 사용해 결정 트리를 구성하는 분류 방법인 Multisurface Method-Tree(MSM-T) [K. P. Bennett, “Decision Tree Construction Via Linear Programming.” Proceedings of the 4th Midwest Artificial Intelligence and Cognitive Science Society, pp. 97-101, 1992]를 사용해 얻었습니다. 관련 있는 특성은 특성 1~4개와 분리 평면 1~3개의 공간에서 전체 검색을 사용해 선택했습니다.

3차원 공간에서 분리 평면을 얻는 데 사용한 실제 선형 계획은 다음에 설명되어 있습니다: [K. P. Bennett and O. L. Mangasarian: “Robust Linear Programming Discrimination of Two Linearly Inseparable Sets”, Optimization Methods and Software 1, 1992, 23-34].

이 데이터베이스는 UW CS ftp 서버에서도 사용할 수 있습니다.

ftp ftp.cs.wisc.edu
cd math-prog/cpo-dataset/machine-learn/WDBC/

참고 문헌

- W.N. Street, W.H. Wolberg and O.L. Mangasarian. Nuclear feature extraction
  for breast tumor diagnosis. IS&T/SPIE 1993 International Symposium on
  Electronic Imaging: Science and Technology, volume 1905, pages 861-870,
  San Jose, CA, 1993.
- O.L. Mangasarian, W.N. Street and W.H. Wolberg. Breast cancer diagnosis and
  prognosis via linear programming. Operations Research, 43(4), pages 570-577,
  July-August 1995.
- W.H. Wolberg, W.N. Street, and O.L. Mangasarian. Machine learning techniques
  to diagnose breast cancer from fine-needle aspirates. Cancer Letters 77 (1994)
  163-171.
