<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.linalg.norm.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.linalg.norm

**numpy.linalg.norm(*x*, *ord=None*, *axis=None*, *keepdims=False*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/linalg/_linalg.py#L2615-L2871)**
  행렬 또는 벡터의 노름입니다.

  이 함수는 `ord` 매개변수의 값에 따라 여덟 가지 행렬 노름 중 하나 또는 (아래에서 설명하는) 무한히 많은 벡터 노름 중 하나를 반환할 수 있습니다.

  **매개변수:**
    **x : array_like**
      입력 배열입니다. *axis*가 None이면, *ord*가 None이 아닌 한 *x*는 1차원 또는 2차원이어야 합니다. *axis*와 *ord*가 모두 None이면 `x.ravel`의 2-노름을 반환합니다.

    **ord : {int, float, inf, -inf, ‘fro’, ‘nuc’}, optional**
      노름의 차수입니다(행렬과 벡터 각각에 대해 지원하는 값은 `Notes` 아래의 표를 참고하세요). inf는 numpy의 *inf* 객체를 뜻합니다. 기본값은 None입니다.

    **axis : {None, int, 2-tuple of ints}, optional.**
      *axis*가 정수이면 벡터 노름을 계산할 *x*의 축을 지정합니다. *axis*가 2-튜플이면 2차원 행렬이 들어 있는 축들을 지정하며, 이 행렬들의 행렬 노름을 계산합니다. *axis*가 None이면 (*x*가 1차원일 때) 벡터 노름 또는 (*x*가 2차원일 때) 행렬 노름을 반환합니다. 기본값은 None입니다.

    **keepdims : bool, 선택 사항**
      True로 설정하면 노름을 계산한 축이 크기 1인 차원으로 결과에 남습니다. 이 옵션을 사용하면 결과가 원래 *x*에 대해 올바르게 브로드캐스트됩니다.

  **반환값:**
    **n : float or ndarray**
      행렬 또는 벡터(들)의 노름입니다.

  더 보기

  **[`scipy.linalg.norm`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.norm.html)**
    SciPy의 비슷한 함수입니다.

  참고 사항

  `ord < 1`인 값의 경우 결과는 엄밀히 말해 수학적 ‘노름’이 아니지만, 여러 수치 계산 목적에 여전히 유용할 수 있습니다.

  다음 노름을 계산할 수 있습니다:

  | ord | 행렬의 노름 | 벡터의 노름 |
  | --- | --- | --- |
  | None | 프로베니우스 노름 | 2-노름 |
  | ‘fro’ | 프로베니우스 노름 | – |
  | ‘nuc’ | 핵 노름(nuclear norm) | – |
  | inf | max(sum(abs(x), axis=1)) | max(abs(x)) |
  | -inf | min(sum(abs(x), axis=1)) | min(abs(x)) |
  | 0 | – | sum(x != 0) |
  | 1 | max(sum(abs(x), axis=0)) | 아래와 같음 |
  | -1 | min(sum(abs(x), axis=0)) | 아래와 같음 |
  | 2 | 2-노름(가장 큰 특잇값) | 아래와 같음 |
  | -2 | 가장 작은 특잇값 | 아래와 같음 |
  | 그 밖의 값 | – | sum(abs(x)**ord)**(1./ord) |

  프로베니우스 노름은 다음과 같이 주어집니다 [[1]](#rac1c834adb66-1):

  \(||A||_F = [\sum_{i,j} abs(a_{i,j})^2]^{1/2}\)

  핵 노름은 특잇값의 합입니다.

  프로베니우스 노름과 핵 노름의 차수는 행렬에 대해서만 정의되며, `x.ndim != 2`이면 ValueError가 발생합니다.

  참고 문헌

  [[1](#id1)]

  G. H. Golub and C. F. Van Loan, *Matrix Computations*,
  Baltimore, MD, Johns Hopkins University Press, 1985, pg. 15

  예제

  ```python
  >>> import numpy as np
  >>> from numpy import linalg as LA
  >>> a = np.arange(9) - 4
  >>> a
  array([-4, -3, -2, ...,  2,  3,  4])
  >>> b = a.reshape((3, 3))
  >>> b
  array([[-4, -3, -2],
         [-1,  0,  1],
         [ 2,  3,  4]])
  ```

  ```python
  >>> LA.norm(a)
  7.745966692414834
  >>> LA.norm(b)
  7.745966692414834
  >>> LA.norm(b, 'fro')
  7.745966692414834
  >>> LA.norm(a, np.inf)
  4.0
  >>> LA.norm(b, np.inf)
  9.0
  >>> LA.norm(a, -np.inf)
  0.0
  >>> LA.norm(b, -np.inf)
  2.0
  ```

  ```python
  >>> LA.norm(a, 1)
  20.0
  >>> LA.norm(b, 1)
  7.0
  >>> LA.norm(a, -1)
  -4.6566128774142013e-010
  >>> LA.norm(b, -1)
  6.0
  >>> LA.norm(a, 2)
  7.745966692414834
  >>> LA.norm(b, 2)
  7.3484692283495345
  ```

  ```python
  >>> LA.norm(a, -2)
  0.0
  >>> LA.norm(b, -2)
  1.8570331885190563e-016 # may vary
  >>> LA.norm(a, 3)
  5.8480354764257312 # may vary
  >>> LA.norm(a, -3)
  0.0
  ```

  *axis* 인수를 사용해 벡터 노름을 계산합니다:

  ```python
  >>> c = np.array([[ 1, 2, 3],
  ...               [-1, 1, 4]])
  >>> LA.norm(c, axis=0)
  array([ 1.41421356,  2.23606798,  5.        ])
  >>> LA.norm(c, axis=1)
  array([ 3.74165739,  4.24264069])
  >>> LA.norm(c, ord=1, axis=1)
  array([ 6.,  6.])
  ```

  *axis* 인수를 사용해 행렬 노름을 계산합니다:

  ```python
  >>> m = np.arange(8).reshape(2,2,2)
  >>> LA.norm(m, axis=(1,2))
  array([  3.74165739,  11.22497216])
  >>> LA.norm(m[0, :, :]), LA.norm(m[1, :, :])
  (3.7416573867739413, 11.224972160321824)
  ```
