<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.sin.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.sin

**numpy.sin(*x*, */*, *out=None*, *, *where=True*, *casting='same_kind'*, *order='K'*, *dtype=None*, *subok=True*[, *signature*])**
  삼각함수 사인을 요소별로 계산합니다.

  **매개변수:**
    **x : array_like**
      라디안 단위의 각도입니다(\(2 \pi\) rad은 360도와 같습니다).

    **out : ndarray, None, or tuple of ndarray and None, optional**
      결과를 저장할 위치입니다. 지정하면 입력이 브로드캐스트되는 형상이어야 합니다. 지정하지 않거나 None이면 새로 할당한 배열을 반환합니다. 튜플(키워드 인수로만 가능)의 길이는 출력 개수와 같아야 합니다.

    **where : array_like, optional**
      이 조건은 입력에 브로드캐스트됩니다. 조건이 True인 위치에서는 *out* 배열이 ufunc 결과로 설정됩니다. 그 밖의 위치에서는 *out* 배열이 원래 값을 유지합니다. 기본값인 `out=None`으로 초기화되지 않은 *out* 배열을 만들면, 그 안에서 조건이 False인 위치는 초기화되지 않은 상태로 남는다는 점에 유의하세요.

    **kwargs**
      다른 키워드 전용 인수는 [ufunc 문서](../ufuncs.md#ufuncs-kwargs)를 참고하세요.

  **반환값:**
    **y : array_like**
      x의 각 요소의 사인입니다. *x*가 스칼라이면 스칼라입니다.

  더 보기

  **[`arcsin`](https://numpy.org/doc/2.5/reference/generated/numpy.arcsin.html#numpy.arcsin "(numpyref에서)"), [`sinh`](https://numpy.org/doc/2.5/reference/generated/numpy.sinh.html#numpy.sinh "(numpyref에서)"), [`cos`](numpy.cos.md#numpy.cos "numpy.cos")**

  참고 사항

  사인은 삼각법(삼각형을 연구하는 수학 분야)의 기본 함수 중 하나입니다. 원점을 중심으로 하는 반지름 1인 원을 생각해 보세요. 반직선이 \(+x\) 축에서 들어와 원점에서 각을 이루고(그 축에서 시계 반대 방향으로 측정) 원점을 떠납니다. 나가는 반직선과 단위원의 교점의 \(y\) 좌표가 그 각의 사인입니다. 값의 범위는 \(x=3\pi / 2\)일 때의 -1부터 \(\pi / 2.\)일 때의 +1까지입니다. 이 함수는 각이 \(\pi\)의 배수일 때 0이 됩니다. \(\pi\)와 \(2\pi\) 사이의 각의 사인은 음수입니다. 사인과 관련 함수의 수많은 성질은 표준 삼각법 교재라면 어디에나 실려 있습니다.

  예제

  ```python
  >>> import numpy as np
  ```

  각도 하나의 사인을 출력합니다.

  ```python
  >>> np.sin(np.pi/2.)
  1.0
  ```

  도 단위로 주어진 각도 배열의 사인을 출력합니다.

  ```python
  >>> np.sin(np.array((0., 30., 45., 60., 90.)) * np.pi / 180. )
  array([ 0.        ,  0.5       ,  0.70710678,  0.8660254 ,  1.        ])
  ```

  사인 함수를 그래프로 그립니다.

  ```python
  >>> import matplotlib.pylab as plt
  >>> x = np.linspace(-np.pi, np.pi, 201)
  >>> plt.plot(x, np.sin(x))
  >>> plt.xlabel('Angle [rad]')
  >>> plt.ylabel('sin(x)')
  >>> plt.axis('tight')
  >>> plt.show()
  ```

  ![../../../../../numpy/_images/numpy-sin-1.png.webp](../../../../numpy/_images/numpy-sin-1.png.webp)
