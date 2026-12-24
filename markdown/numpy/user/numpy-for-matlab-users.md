<!-- 원문: https://numpy.org/doc/stable/user/numpy-for-matlab-users.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# MATLAB 사용자를 위한 NumPy

## 소개

MATLAB®과 NumPy는 공통점이 많지만, NumPy는 MATLAB의 복제품이 아니라 Python과 함께 동작하도록 만들어졌습니다. 이 안내서는 MATLAB 사용자가 NumPy를 시작하는 데 도움을 줍니다.

## 몇 가지 주요 차이점

|  |  |
| --- | --- |
| MATLAB에서 기본 타입은 스칼라의 경우에도 다차원 배열입니다. MATLAB의 배열 대입은 차원 수와 타입을 지정하지 않는 한 배정밀도 부동소수점 수의 2D 배열로 저장됩니다. 이러한 배열의 2D 인스턴스에 대한 연산은 선형대수의 행렬 연산을 본떠 만들어졌습니다. | NumPy에서 기본 타입은 다차원 `array`입니다. NumPy의 배열 대입은 차원 수와 타입을 지정하지 않는 한 보통 시퀀스의 객체를 담는 데 필요한 최소 타입의 [n차원 배열](https://numpy.org/doc/2.5/reference/arrays.html#arrays "(numpyref에서)")로 저장됩니다. NumPy는 연산을 요소별로 수행하므로, 2D 배열을 `*`로 곱하는 것은 행렬 곱셈이 아니라 요소별 곱셈입니다. (Python 3.5부터 사용할 수 있는 `@` 연산자는 일반적인 행렬 곱셈에 사용할 수 있습니다.) |
| MATLAB은 인덱스를 1부터 매깁니다. `a(1)`이 첫 번째 요소입니다. [INDEXING 참고 사항 보기](#numpy-for-matlab-users-notes) | NumPy는 Python과 마찬가지로 인덱스를 0부터 매깁니다. `a[0]`이 첫 번째 요소입니다. |
| MATLAB의 스크립트 언어는 선형대수를 위해 만들어졌으므로 일부 배열 조작 구문은 NumPy보다 더 간결합니다. 반면에 GUI를 추가하고 완전한 애플리케이션을 만들기 위한 API는 다소 나중에 덧붙여진 것에 가깝습니다. | NumPy는 범용 언어인 Python을 기반으로 합니다. NumPy의 장점은 [SciPy](https://www.scipy.org/), [Matplotlib](https://matplotlib.org/), [Pandas](https://pandas.pydata.org/), [OpenCV](https://opencv.org/) 등을 포함한 Python 라이브러리를 사용할 수 있다는 것입니다. 또한 Python은 다른 소프트웨어에 [스크립트 언어로 내장](https://en.wikipedia.org/wiki/List_of_Python_software#Embedded_as_a_scripting_language)되는 경우가 많아, 그곳에서도 NumPy를 사용할 수 있습니다. |
| MATLAB 배열 슬라이싱은 값에 의한 전달(pass-by-value) 의미론을 사용하며, 필요할 때까지 사본이 만들어지지 않도록 지연 쓰기 시 복사(copy-on-write) 방식을 사용합니다. 슬라이싱 연산은 배열의 일부를 복사합니다. | NumPy 배열 슬라이싱은 인수를 복사하지 않는 참조에 의한 전달(pass-by-reference)을 사용합니다. 슬라이싱 연산은 배열에 대한 뷰입니다. |

## 대략적인 대응 표현

아래 표는 몇 가지 일반적인 MATLAB 표현식에 대략 대응하는 표현을 보여 줍니다. 이들은 비슷한 표현식이지 동등한 표현식이 아닙니다. 자세한 내용은 [문서](https://numpy.org/doc/2.5/reference/index.html#reference "(numpyref에서)")를 참고하세요.

아래 표에서는 Python에서 다음 명령을 실행했다고 가정합니다.

```python
import numpy as np
from scipy import io, integrate, linalg, signal
from scipy.sparse.linalg import cg, eigs
```

또한 아래에서 참고 사항이 “행렬”을 언급하면 인수가 2차원 개체라고 가정합니다.

### 범용 대응 표현

| MATLAB | NumPy | 참고 사항 |
| --- | --- | --- |
| `help func` | `info(func)` 또는 `help(func)` 또는 `func?`(IPython에서) | 함수 *func*에 대한 도움말을 봅니다 |
| `which func` | [HELP 참고 사항 보기](#numpy-for-matlab-users-notes) | *func*이 정의된 위치를 찾습니다 |
| `type func` | `np.source(func)` 또는 `func??`(IPython에서) | *func*의 소스를 출력합니다(네이티브 함수가 아닌 경우) |
| `% comment` | `# comment` | 코드 한 줄에 `comment`라는 텍스트로 주석을 답니다 |
| ```python for i=1:3     fprintf('%i\n',i) end ``` | ```python for i in range(1, 4):    print(i) ``` | for 루프로 [`range`](../../python/builtins/stdtypes.md#range "(in Python v3.15)")를 사용해 숫자 1, 2, 3을 출력합니다 |
| `a && b` | `a and b` | 단락 평가 논리 AND 연산자([Python 네이티브 연산자](../../python/builtins/stdtypes.md#boolean "(in Python v3.15)")), 스칼라 인수만 가능 |
| `a || b` | `a or b` | 단락 평가 논리 OR 연산자([Python 네이티브 연산자](../../python/builtins/stdtypes.md#boolean "(in Python v3.15)")), 스칼라 인수만 가능 |
| ```matlab >> 4 == 4 ans = 1 >> 4 == 5 ans = 0 ``` | ```python >>> 4 == 4 True >>> 4 == 5 False ``` | MATLAB의 논리 타입이 `1`과 `0`인 것과 달리, Python의 [불리언 객체](../../python/builtins/stdtypes.md#bltin-boolean-values "(in Python v3.15)")는 `True`와 `False`입니다. |
| ```matlab a=4 if a==4     fprintf('a = 4\n') elseif a==5     fprintf('a = 5\n') end ``` | ```python a = 4 if a == 4:     print('a = 4') elif a == 5:     print('a = 5') ``` | `a`가 4인지 5인지 확인하고 결과를 출력하는 if-else 문을 만듭니다 |
| `1*i`, `1*j`, `1i`, `1j` | `1j` | 복소수 |
| `eps` | `np.finfo(float).eps` 또는 `np.spacing(1)` | 배정밀도에서 1과 그다음으로 큰 표현 가능한 실수 사이의 거리 |
| `load data.mat` | `io.loadmat('data.mat')` | `data.mat` 파일에 저장된 MATLAB 변수를 불러옵니다. (참고: MATLAB/Octave에서 배열을 `data.mat`에 저장할 때는 최신 바이너리 형식을 사용하세요. `scipy.io.loadmat`은 저장된 배열과 추가 정보를 담은 딕셔너리를 생성합니다.) |
| `ode45` | `integrate.solve_ivp(f)` | Runge-Kutta 4,5로 ODE를 적분합니다 |
| `ode15s` | `integrate.solve_ivp(f, method='BDF')` | BDF 방법으로 ODE를 적분합니다 |

### 선형대수 대응 표현

| MATLAB | NumPy | 참고 사항 |
| --- | --- | --- |
| `ndims(a)` | `np.ndim(a)` 또는 `a.ndim` | 배열 `a`의 차원 수 |
| `numel(a)` | `np.size(a)` 또는 `a.size` | 배열 `a`의 요소 개수 |
| `size(a)` | `np.shape(a)` 또는 `a.shape` | 배열 `a`의 “크기” |
| `size(a,n)` | `a.shape[n-1]` | 배열 `a`의 n번째 차원의 요소 개수를 가져옵니다. (MATLAB은 1부터 시작하는 인덱싱을 사용하고 Python은 0부터 시작하는 인덱싱을 사용한다는 점에 유의하세요. 참고 사항 [INDEXING](#numpy-for-matlab-users-notes)을 참고하세요) |
| `[ 1 2 3; 4 5 6 ]` | `np.array([[1., 2., 3.], [4., 5., 6.]])` | 2x3 2D 배열을 정의합니다 |
| `[ a b; c d ]` | `np.block([[a, b], [c, d]])` | 블록 `a`, `b`, `c`, `d`로 행렬을 구성합니다 |
| `a(end)` | `a[-1]` | MATLAB 벡터(1xn 또는 nx1) 또는 (길이가 n인) 1D NumPy 배열 `a`의 마지막 요소에 접근합니다 |
| `a(2,5)` | `a[1, 4]` | 2D 배열 `a`의 두 번째 행, 다섯 번째 열의 요소에 접근합니다 |
| `a(2,:)` | `a[1]` 또는 `a[1, :]` | 2D 배열 `a`의 두 번째 행 전체 |
| `a(1:5,:)` | `a[0:5]` 또는 `a[:5]` 또는 `a[0:5, :]` | 2D 배열 `a`의 처음 5개 행 |
| `a(end-4:end,:)` | `a[-5:]` | 2D 배열 `a`의 마지막 5개 행 |
| `a(1:3,5:9)` | `a[0:3, 4:9]` | 2D 배열 `a`의 첫 번째부터 세 번째까지의 행과 다섯 번째부터 아홉 번째까지의 열. |
| `a([2,4,5],[1,3])` | `a[np.ix_([1, 3, 4], [0, 2])]` | 2, 4, 5번째 행과 1, 3번째 열. 이렇게 하면 행렬을 수정할 수 있으며, 일반 슬라이스가 필요하지 않습니다. |
| `a(3:2:21,:)` | `a[2:21:2,:]` | 세 번째부터 스물한 번째까지 `a`의 행을 하나씩 건너뛴 것 |
| `a(1:2:end,:)` | `a[::2, :]` | 첫 번째부터 시작해 `a`의 행을 하나씩 건너뛴 것 |
| `a(end:-1:1,:)` 또는 `flipud(a)` | `a[::-1,:]` | 행의 순서를 뒤집은 `a` |
| `a([1:end 1],:)` | `a[np.r_[:len(a),0]]` | 첫 번째 행의 사본을 끝에 추가한 `a` |
| `a.'` | `a.transpose()` 또는 `a.T` | `a`의 전치 |
| `a'` | `a.conj().transpose()` 또는 `a.conj().T` | `a`의 켤레 전치 |
| `a * b` | `a @ b` | 행렬 곱셈 |
| `a .* b` | `a * b` | 요소별 곱셈 |
| `a./b` | `a/b` | 요소별 나눗셈 |
| `a.^3` | `a**3` | 요소별 거듭제곱 |
| `(a > 0.5)` | `(a > 0.5)` | i,j번째 요소가 (a_ij > 0.5)인 행렬. MATLAB의 결과는 논리값 0과 1의 배열입니다. NumPy의 결과는 불리언 값 `False`와 `True`의 배열입니다. |
| `find(a > 0.5)` | `np.nonzero(a > 0.5)` | (`a` > 0.5)인 인덱스를 찾습니다 |
| `a(:,find(v > 0.5))` | `a[:,np.nonzero(v > 0.5)[0]]` | 벡터 v > 0.5인 `a`의 열을 추출합니다 |
| `a(:,find(v>0.5))` | `a[:, v.T > 0.5]` | 열 벡터 v > 0.5인 `a`의 열을 추출합니다 |
| `a(a<0.5)=0` | `a[a < 0.5]=0` | 0.5보다 작은 요소를 0으로 만든 `a` |
| `a .* (a>0.5)` | `a * (a > 0.5)` | 0.5보다 작은 요소를 0으로 만든 `a` |
| `a(:) = 3` | `a[:] = 3` | 모든 값을 같은 스칼라 값으로 설정합니다 |
| `y=x` | `y = x.copy()` | NumPy는 참조로 대입합니다 |
| `y=x(2,:)` | `y = x[1, :].copy()` | NumPy 슬라이스는 참조입니다 |
| `y=x(:)` | `y = x.flatten()` | 배열을 벡터로 바꿉니다(이때 강제로 사본이 만들어진다는 점에 유의하세요). MATLAB과 같은 데이터 순서를 얻으려면 `x.flatten('F')`를 사용하세요. |
| `1:10` | `np.arange(1., 11.)` 또는 `np.r_[1.:11.]` 또는 `np.r_[1:10:10j]` | 증가하는 벡터를 생성합니다(참고 사항 [RANGES](#numpy-for-matlab-users-notes) 참고) |
| `0:9` | `np.arange(10.)` 또는 `np.r_[:10.]` 또는 `np.r_[:9:10j]` | 증가하는 벡터를 생성합니다(참고 사항 [RANGES](#numpy-for-matlab-users-notes) 참고) |
| `[1:10]'` | `np.arange(1.,11.)[:, np.newaxis]` | 열 벡터를 생성합니다 |
| `zeros(3,4)` | `np.zeros((3, 4))` | 64비트 부동소수점 0으로 채워진 3x4 2차원 배열 |
| `zeros(3,4,5)` | `np.zeros((3, 4, 5))` | 64비트 부동소수점 0으로 채워진 3x4x5 3차원 배열 |
| `ones(3,4)` | `np.ones((3, 4))` | 64비트 부동소수점 1로 채워진 3x4 2차원 배열 |
| `eye(3)` | `np.eye(3)` | 3x3 단위 행렬 |
| `diag(a)` | `np.diag(a)` | 2D 배열 `a`의 대각 요소로 이루어진 벡터를 반환합니다 |
| `diag(v,0)` | `np.diag(v, 0)` | 0이 아닌 값이 벡터 `v`의 요소인 정방 대각 행렬을 반환합니다 |
| ```matlab rng(42,'twister') rand(3,4) ``` | ```python from numpy.random import default_rng rng = default_rng(42) rng.random((3, 4)) ```  또는 이전 버전에서는 `random.rand((3, 4))` | 기본 난수 생성기와 시드 = 42를 사용해 무작위 3x4 배열을 생성합니다 |
| `linspace(1,3,4)` | `np.linspace(1,3,4)` | 1과 3 사이(양 끝 포함)의 균등한 간격의 표본 4개 |
| `[x,y]=meshgrid(0:8,0:5)` | `np.mgrid[0:9.,0:6.]` 또는 `np.meshgrid(r_[0:9.],r_[0:6.])` | 2D 배열 두 개: 하나는 x 값, 다른 하나는 y 값 |
|  | `ogrid[0:9.,0:6.]` 또는 `np.ix_(np.r_[0:9.],np.r_[0:6.]` | 격자에서 함수를 평가하는 가장 좋은 방법 |
| `[x,y]=meshgrid([1,2,4],[2,4,5])` | `np.meshgrid([1,2,4],[2,4,5])` |  |
|  | `np.ix_([1,2,4],[2,4,5])` | 격자에서 함수를 평가하는 가장 좋은 방법 |
| `repmat(a, m, n)` | `np.tile(a, (m, n))` | `a`의 사본을 m x n개 만듭니다 |
| `[a b]` | `np.concatenate((a,b),1)` 또는 `np.hstack((a,b))` 또는 `np.column_stack((a,b))` 또는 `np.c_[a,b]` | `a`와 `b`의 열을 이어 붙입니다 |
| `[a; b]` | `np.concatenate((a,b))` 또는 `np.vstack((a,b))` 또는 `np.r_[a,b]` | `a`와 `b`의 행을 이어 붙입니다 |
| `max(max(a))` | `a.max()` 또는 `np.nanmax(a)` | `a`의 최대 요소(MATLAB의 경우 ndims(a)<=2이며, NaN이 있으면 `nanmax`는 이를 무시하고 가장 큰 값을 반환합니다) |
| `max(a)` | `a.max(0)` | 배열 `a`의 각 열의 최대 요소 |
| `max(a,[],2)` | `a.max(1)` | 배열 `a`의 각 행의 최대 요소 |
| `max(a,b)` | `np.maximum(a, b)` | `a`와 `b`를 요소별로 비교하고 각 쌍에서 최댓값을 반환합니다 |
| `norm(v)` | `np.sqrt(v @ v)` 또는 `np.linalg.norm(v)` | 벡터 `v`의 L2 노름 |
| `a & b` | `logical_and(a,b)` | 요소별 AND 연산자(NumPy ufunc) [LOGICOPS 참고 사항 보기](#numpy-for-matlab-users-notes) |
| `a | b` | `np.logical_or(a,b)` | 요소별 OR 연산자(NumPy ufunc) [LOGICOPS 참고 사항 보기](#numpy-for-matlab-users-notes) |
| `bitand(a,b)` | `a & b` | 비트 AND 연산자(Python 네이티브 및 NumPy ufunc) |
| `bitor(a,b)` | `a | b` | 비트 OR 연산자(Python 네이티브 및 NumPy ufunc) |
| `inv(a)` | `linalg.inv(a)` | 정방 2D 배열 `a`의 역행렬 |
| `pinv(a)` | `linalg.pinv(a)` | 2D 배열 `a`의 유사 역행렬 |
| `rank(a)` | `np.linalg.matrix_rank(a)` | 2D 배열 `a`의 행렬 계수(rank) |
| `a\b` | `a`가 정방이면 `linalg.solve(a, b)`, 그렇지 않으면 `linalg.lstsq(a, b)` | a x = b의 x에 대한 해 |
| `b/a` | 대신 `a.T x.T = b.T`를 풉니다 | x a = b의 x에 대한 해 |
| `[U,S,V]=svd(a)` | `U, S, Vh = linalg.svd(a); V = Vh.T` | `a`의 특잇값 분해 |
| `chol(a)` | `linalg.cholesky(a)` | 2D 배열의 촐레스키 분해 |
| `[V,D]=eig(a)` | `D,V = linalg.eig(a)` | `a`의 고윳값 \(\lambda\)와 고유벡터 \(v\). 여기서 \(\mathbf{a} v = \lambda v\)입니다 |
| `[V,D]=eig(a,b)` | `D,V = linalg.eig(a, b)` | `a`, `b`의 고윳값 \(\lambda\)와 고유벡터 \(v\). 여기서 \(\mathbf{a} v = \lambda \mathbf{b} v\)입니다 |
| `[V,D]=eigs(a,3)` | `D,V = eigs(a, k=3)` | 2D 배열 `a`의 가장 큰 고윳값 `k=3`개와 고유벡터를 구합니다 |
| `[Q,R]=qr(a,0)` | `Q,R = linalg.qr(a)` | QR 분해 |
| `[L,U,P]=lu(a)`, 여기서 `a==P'*L*U` | `P,L,U = linalg.lu(a)`, 여기서 `a == P@L@U` | 부분 피벗팅을 사용한 LU 분해(참고: P(MATLAB) == transpose(P(NumPy))) |
| `conjgrad` | `cg` | 켤레 기울기 솔버 |
| `fft(a)` | `np.fft.fft(a)` | `a`의 푸리에 변환 |
| `ifft(a)` | `np.fft.ifft(a)` | `a`의 역 푸리에 변환 |
| `sort(a)` | `np.sort(a)` 또는 `a.sort(axis=0)` | 2D 배열 `a`의 각 열을 정렬합니다 |
| `sort(a, 2)` | `np.sort(a, axis=1)` 또는 `a.sort(axis=1)` | 2D 배열 `a`의 각 행을 정렬합니다 |
| `[b,I]=sortrows(a,1)` | `I = np.argsort(a[:, 0]); b = a[I,:]` | 배열 `a`를 첫 번째 열을 기준으로 행을 정렬해 배열 `b`로 저장합니다 |
| `x = Z\y` | `x = linalg.lstsq(Z, y)` | \(\mathbf{Zx}=\mathbf{y}\) 형태의 선형 회귀를 수행합니다 |
| `decimate(x, q)` | `signal.resample(x, np.ceil(len(x)/q))` | 저역 통과 필터링으로 다운샘플링합니다 |
| `unique(a)` | `np.unique(a)` | 배열 `a`에 있는 고유한 값의 벡터 |
| `squeeze(a)` | `a.squeeze()` | 배열 `a`에서 크기가 1인 차원을 제거합니다. MATLAB은 항상 2D 이상의 배열을 반환하지만 NumPy는 0D 이상의 배열을 반환한다는 점에 유의하세요 |

## 참고 사항

**부분 행렬**: 부분 행렬에 대한 대입은 `ix_` 명령을 사용해 인덱스 리스트로 할 수 있습니다. 예를 들어 2D 배열 `a`에 대해 `ind=[1, 3]; a[np.ix_(ind, ind)] += 100`과 같이 할 수 있습니다.

**HELP**: MATLAB의 `which` 명령에 직접 대응하는 것은 없지만, [`help`](../../python/builtins/functions.md#help "(in Python v3.15)") 명령은 보통 함수가 위치한 파일 이름을 표시합니다. Python에는 `inspect` 모듈(`import inspect`를 실행하세요)도 있으며, 이 모듈이 제공하는 `getfile`이 동작하는 경우가 많습니다.

**INDEXING**: MATLAB은 1부터 시작하는 인덱싱을 사용하므로 시퀀스의 첫 요소의 인덱스는 1입니다. Python은 0부터 시작하는 인덱싱을 사용하므로 시퀀스의 첫 요소의 인덱스는 0입니다. 각각 장단점이 있어 혼란과 격렬한 논쟁이 생깁니다. 1부터 시작하는 인덱싱은 시퀀스의 “첫 번째” 요소의 인덱스가 1인 일반적인 인간 언어의 용법과 일치합니다. 0부터 시작하는 인덱싱은 [인덱싱을 단순하게 합니다](https://groups.google.com/group/comp.lang.python/msg/1bf4d925dfbf368?q=g:thl3498076713d&hl=en). [Edsger W. Dijkstra 교수의 글](https://www.cs.utexas.edu/users/EWD/transcriptions/EWD08xx/EWD831.html)도 참고하세요.

**RANGES**: MATLAB에서 `0:5`는 범위 리터럴로도, (소괄호 안의) ‘슬라이스’ 인덱스로도 사용할 수 있습니다. 그러나 Python에서 `0:5` 같은 구성은 *오직* (대괄호 안의) 슬라이스 인덱스로만 사용할 수 있습니다. 그래서 NumPy에서도 비슷하게 간결한 범위 생성 메커니즘을 사용할 수 있도록 다소 별난 `r_` 객체가 만들어졌습니다. `r_`는 함수나 생성자처럼 호출하지 않고 대괄호를 사용해 *인덱싱*한다는 점에 유의하세요. 이렇게 하면 인수에 Python의 슬라이스 구문을 사용할 수 있습니다.

**LOGICOPS**: NumPy에서 `&`나 `|`는 비트 AND/OR이지만, MATLAB에서 &와 `|`는 논리 AND/OR입니다. 둘은 똑같이 동작하는 것처럼 보일 수 있지만 중요한 차이가 있습니다. MATLAB의 `&`나 `|` 연산자를 사용했을 상황이라면 NumPy ufunc인 `logical_and`/`logical_or`를 사용해야 합니다. MATLAB과 NumPy의 `&`와 `|` 연산자 사이의 주목할 만한 차이는 다음과 같습니다.

- 논리값 {0,1}이 아닌 입력: NumPy의 출력은 입력의 비트 AND입니다. MATLAB은 0이 아닌 모든 값을 1로 취급하고 논리 AND를 반환합니다. 예를 들어 NumPy에서 `(3 & 4)`는 `0`이지만, MATLAB에서는 `3`과 `4`가 모두 논리적 참으로 간주되어 `(3 & 4)`가 `1`을 반환합니다.
- 우선순위: NumPy의 & 연산자는 `<`와 `>` 같은 논리 연산자보다 우선순위가 높습니다. MATLAB은 그 반대입니다.

인수가 불리언이라는 것을 알고 있다면 NumPy의 비트 연산자를 사용해도 되지만, `z = (x > 1) & (x < 2)`처럼 괄호에 주의해야 합니다. NumPy에 `logical_and`와 `logical_or`의 연산자 형태가 없는 것은 Python 설계의 아쉬운 결과입니다.

**RESHAPE와 LINEAR INDEXING**: MATLAB은 스칼라 인덱스나 선형 인덱스로 다차원 배열에 접근하는 것을 항상 허용하지만 NumPy는 그렇지 않습니다. 선형 인덱스는 MATLAB 프로그램에서 흔합니다. 예를 들어 행렬에 대한 `find()`는 선형 인덱스를 반환하지만 NumPy의 find는 다르게 동작합니다. MATLAB 코드를 변환할 때는 먼저 행렬을 선형 시퀀스로 재형성하고, 몇 가지 인덱싱 연산을 수행한 다음, 다시 원래대로 재형성해야 할 수도 있습니다. reshape은 (보통) 같은 저장 공간에 대한 뷰를 만들므로 이 작업을 꽤 효율적으로 할 수 있을 것입니다. NumPy에서 reshape이 사용하는 스캔 순서는 기본적으로 ‘C’ 순서이지만, MATLAB은 Fortran 순서를 사용한다는 점에 유의하세요. 단순히 선형 시퀀스로 변환했다가 되돌리는 것이라면 이는 중요하지 않습니다. 그러나 스캔 순서에 의존하는 MATLAB 코드의 reshape을 변환한다면, MATLAB 코드 `z = reshape(x,3,4);`는 NumPy에서 `z = x.reshape(3,4,order='F').copy()`가 되어야 합니다.

## ‘array’와 ‘matrix’ 중 어느 것을 사용해야 하나요?

역사적으로 NumPy는 이항 연산을 선형대수 연산으로 만드는 ndarray의 서브클래스인 특별한 행렬 타입 *np.matrix*를 제공해 왔습니다. 일부 기존 코드에서 *np.array* 대신 이것이 사용된 것을 볼 수 있습니다. 그렇다면 어느 것을 사용해야 할까요?

### 짧은 답변

**배열을 사용하세요**.

- MATLAB에서 지원하는 다차원 배열 대수를 지원합니다
- NumPy의 표준 벡터/행렬/텐서 타입입니다. 많은 NumPy 함수가 행렬이 아닌 배열을 반환합니다.
- 요소별 연산과 선형대수 연산이 명확하게 구분됩니다.
- 원한다면 표준 벡터나 행/열 벡터를 사용할 수 있습니다.

Python 3.5 이전에는 배열 타입을 사용할 때의 유일한 단점이 두 텐서를 곱하기(축소하기) 위해(스칼라곱, 행렬 벡터 곱셈 등) `*` 대신 `dot`을 사용해야 한다는 것이었습니다. Python 3.5부터는 행렬 곱셈 `@` 연산자를 사용할 수 있습니다.

이러한 점을 고려해 궁극적으로 `matrix`를 사용 중단할 계획입니다.

### 긴 답변

NumPy에는 `array` 클래스와 `matrix` 클래스가 모두 있습니다. `array` 클래스는 여러 종류의 수치 계산을 위한 범용 n차원 배열로 만들어졌고, `matrix`는 특히 선형대수 계산을 쉽게 하기 위해 만들어졌습니다. 실제로 둘 사이의 주요 차이점은 몇 가지뿐입니다.

- 연산자 `*`와 `@`, 함수 `dot()`과 `multiply()`:

  - `array`의 경우 `*`는 **요소별 곱셈을 의미**하고, `@`는 **행렬 곱셈을 의미**합니다. 이들에는 각각 대응하는 함수 `multiply()`와 `dot()`이 있습니다.
  - `matrix`의 경우 `*`는 **행렬 곱셈을 의미**하며, 요소별 곱셈을 하려면 `multiply()` 함수를 사용해야 합니다.
- 벡터(1차원 배열) 처리

  - `array`의 경우 **벡터 형상 1xN, Nx1, N은 모두 서로 다릅니다**. `A[:,1]` 같은 연산은 형상이 Nx1인 2차원 배열이 아니라 형상이 N인 1차원 배열을 반환합니다. 1차원 `array`에 대한 전치는 아무 일도 하지 않습니다.
  - `matrix`의 경우 **1차원 배열은 항상 1xN 또는 Nx1 행렬로 상향 변환됩니다**(행 벡터 또는 열 벡터). `A[:,1]`은 형상이 Nx1인 2차원 행렬을 반환합니다.
- 더 높은 차원의 배열(ndim > 2) 처리

  - `array` 객체는 **차원 수가 2보다 클 수 있습니다**.
  - `matrix` 객체는 **항상 정확히 두 개의 차원을 가집니다**.
- 편의 어트리뷰트

  - `array`에는 데이터의 전치를 반환하는 **.T 어트리뷰트가 있습니다**.
  - `matrix`에는 각각 행렬의 켤레 전치, 역행렬, `asarray()`를 반환하는 **.H, .I, .A 어트리뷰트도 있습니다**.
- 편의 생성자

  - `array` 생성자는 `array([[1,2,3],[4,5,6]])`처럼 **(중첩된) Python 시퀀스를 초기화 값으로 받습니다**.
  - `matrix` 생성자는 추가로 `matrix("[1 2 3; 4 5 6]")`처럼 **편리한 문자열 초기화 값을 받습니다**.

둘 다 사용할 때의 장단점이 있습니다.

- `array`

  - `:)` 요소별 곱셈이 쉽습니다: `A*B`.
  - `:(` 행렬 곱셈에는 별도의 연산자 `@`가 있다는 것을 기억해야 합니다.
  - `:)` 1차원 배열을 행 벡터와 열 벡터 *어느 쪽으로든* 취급할 수 있습니다. `A @ v`는 `v`를 열 벡터로 취급하고, `v @ A`는 `v`를 행 벡터로 취급합니다. 이렇게 하면 전치를 많이 입력하지 않아도 됩니다.
  - `:)` `array`는 “기본” NumPy 타입이므로 가장 많이 테스트되며, NumPy를 사용하는 서드파티 코드가 반환할 가능성이 가장 높은 타입입니다.
  - `:)` 차원 수에 관계없이 데이터를 능숙하게 처리합니다.
  - `:)` 텐서 대수에 익숙하다면, 의미론이 텐서 대수에 더 가깝습니다.
  - `:)` *모든* 연산(`*`, `/`, `+`, `-` 등)이 요소별로 동작합니다.
  - `:(` `scipy.sparse`의 희소 행렬은 배열과 그다지 잘 상호 작용하지 않습니다.
- `matrix`

  - `:\\` 동작이 MATLAB 행렬의 동작과 더 비슷합니다.
  - `<:(` 최대 2차원입니다. 3차원 데이터를 담으려면 `array`나 `matrix`의 Python 리스트가 필요합니다.
  - `<:(` 최소 2차원입니다. 벡터를 가질 수 없습니다. 벡터는 단일 열 행렬이나 단일 행 행렬로 캐스팅해야 합니다.
  - `<:(` NumPy에서는 `array`가 기본이므로, 인수로 `matrix`를 주더라도 일부 함수는 `array`를 반환할 수 있습니다. NumPy 함수에서는 이런 일이 일어나지 않아야 하지만(일어난다면 버그입니다), NumPy에 기반한 서드파티 코드는 NumPy처럼 타입 보존을 지키지 않을 수 있습니다.
  - `:)` `A*B`는 행렬 곱셈이므로 선형대수에서 쓰는 것과 똑같아 보입니다(Python >= 3.5에서는 일반 배열도 `@` 연산자로 같은 편의를 누릴 수 있습니다).
  - `<:(` 요소별 곱셈을 하려면 함수 `multiply(A,B)`를 호출해야 합니다.
  - `<:(` 연산자 오버로딩의 사용이 다소 비논리적입니다. `*`는 요소별로 동작하지 않지만 `/`는 요소별로 동작합니다.
  - `scipy.sparse`와의 상호 작용이 조금 더 깔끔합니다.

따라서 `array`를 사용하는 것이 훨씬 더 권장됩니다. 실제로 궁극적으로 `matrix`를 사용 중단할 계획입니다.

## 환경 사용자 정의하기

MATLAB에서 환경을 사용자 정의하는 데 사용할 수 있는 주된 도구는 즐겨 쓰는 함수의 위치를 포함하도록 검색 경로를 수정하는 것입니다. 이러한 사용자 정의를 MATLAB이 시작할 때 실행하는 시작 스크립트에 넣을 수 있습니다.

NumPy, 더 정확히는 Python에도 비슷한 기능이 있습니다.

- 자신의 모듈 위치를 포함하도록 Python 검색 경로를 수정하려면 `PYTHONPATH` 환경 변수를 정의하세요.
- 대화형 Python 인터프리터가 시작될 때 특정 스크립트 파일이 실행되게 하려면, 시작 스크립트의 이름을 담도록 `PYTHONSTARTUP` 환경 변수를 정의하세요.

경로에 있는 것은 무엇이든 즉시 호출할 수 있는 MATLAB과 달리, Python에서는 먼저 ‘import’ 문을 실행해야 특정 파일의 함수에 접근할 수 있습니다.

예를 들어 다음과 같은 시작 스크립트를 만들 수 있습니다(참고: 이것은 예제일 뿐이며 “모범 사례”를 말하는 것이 아닙니다).

```python
# Make all numpy available via shorter 'np' prefix
import numpy as np
#
# Make the SciPy linear algebra functions available as linalg.func()
# e.g. linalg.lu, linalg.eig (for general l*B@u==A@u solution)
from scipy import linalg
#
# Define a Hermitian function
def hermitian(A, **kwargs):
    return np.conj(A,**kwargs).T
# Make a shortcut for hermitian:
#    hermitian(A) --> H(A)
H = hermitian
```

사용 중단된 *matrix*와 그 밖의 *matlib* 함수를 사용하려면 다음과 같이 합니다.

```python
# Make all matlib functions accessible at the top level via M.func()
import numpy.matlib as M
# Make some matlib functions accessible directly at the top level via, e.g. rand(3,3)
from numpy.matlib import matrix,rand,zeros,ones,empty,eye
```

## 링크

조금 오래된 또 다른 MATLAB/NumPy 상호 참조는 <https://mathesaurus.sf.net/> 에서 찾을 수 있습니다

Python으로 과학 작업을 하기 위한 광범위한 도구 목록은 [주제별 소프트웨어 페이지](https://projects.scipy.org/topical-software.html)에서 찾을 수 있습니다.

Python을 스크립트 언어로 사용하는 소프트웨어 목록은 [List of Python software: scripting](https://en.wikipedia.org/wiki/List_of_Python_software#Embedded_as_a_scripting_language)을 참고하세요

MATLAB®과 SimuLink®는 The MathWorks, Inc.의 등록 상표입니다.
