<!-- 원문: https://numpy.org/doc/stable/user/how-to-print.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NumPy 배열 출력하기

이 페이지에서는 출력되는 NumPy 배열의 서식을 제어하는 방법을 설명합니다. 이러한 출력 옵션은 배열에만 적용되고 스칼라에는 적용되지 않는다는 점에 유의하세요.

## 출력 옵션 정의하기

### 전역으로 설정 적용하기

[`numpy.set_printoptions`](https://numpy.org/doc/2.5/reference/generated/numpy.set_printoptions.html#numpy.set_printoptions "(numpyref에서)")를 사용하면 전체 런타임 세션의 출력 옵션을 변경할 수 있습니다. 현재 출력 설정을 살펴보려면 [`numpy.get_printoptions`](https://numpy.org/doc/2.5/reference/generated/numpy.get_printoptions.html#numpy.get_printoptions "(numpyref에서)")를 사용하세요.

```python
>>> np.set_printoptions(precision=2)
>>> np.get_printoptions()
{'edgeitems': 3, 'threshold': 1000, 'floatmode': 'maxprec', 'precision': 2, 'suppress': False, 'linewidth': 75, 'nanstr': 'nan', 'infstr': 'inf', 'sign': '-', 'formatter': None, 'legacy': False, 'override_repr': None}
```

기본 설정을 복원하려면 다음을 사용하세요.

```python
>>> np.set_printoptions(edgeitems=3, infstr='inf',
... linewidth=75, nanstr='nan', precision=8,
... suppress=False, threshold=1000, formatter=None)
```

### 임시로 설정 적용하기

특정 범위 안에서 출력 설정을 임시로 재정의하려면 [`numpy.printoptions`](https://numpy.org/doc/2.5/reference/generated/numpy.printoptions.html#numpy.printoptions "(numpyref에서)")를 컨텍스트 관리자로 사용하세요.

```python
>>> arr = np.array([0.155, 0.184, 0.173])
>>> with np.printoptions(precision=2):
...     print(arr)
[0.15 0.18 0.17]
```

[`numpy.set_printoptions`](https://numpy.org/doc/2.5/reference/generated/numpy.set_printoptions.html#numpy.set_printoptions "(numpyref에서)")에 적용되는 모든 키워드는 [`numpy.printoptions`](https://numpy.org/doc/2.5/reference/generated/numpy.printoptions.html#numpy.printoptions "(numpyref에서)")에도 적용됩니다.

## 정밀도 자릿수 변경하기

표시되는 소수 자릿수의 기본값은 8입니다. `precision` 키워드를 사용해 이 숫자를 변경할 수 있습니다.

```python
>>> arr = np.array([0.1, 0.184, 0.17322])
>>> with np.printoptions(precision=2):
...     print(arr)
[0.1 0.18 0.17]
```

`floatmode` 옵션은 `precision` 설정을 해석하는 방식을 결정합니다. 기본값인 `floatmode=maxprec_equal`은 값을 고유하게 나타내는 데 필요한 최소 자릿수로 값을 표시하며, 모든 요소에 같은 자릿수를 사용합니다. `precision`으로 지정한 것과 정확히 같은 자릿수를 표시하려면 `floatmode=fixed`를 사용하세요.

```python
>>> arr = np.array([0.1, 0.184, 0.173], dtype=np.float32)
>>> with np.printoptions(precision=2, floatmode="fixed"):
...     print(arr)
[0.10 0.18 0.17]
```

## *nan*과 *inf*가 표시되는 방식 변경하기

기본적으로 [`numpy.nan`](https://numpy.org/doc/2.5/reference/constants.html#numpy.nan "(numpyref에서)")은 *nan*으로, [`numpy.inf`](https://numpy.org/doc/2.5/reference/constants.html#numpy.inf "(numpyref에서)")는 *inf*로 표시됩니다. `nanstr`과 `infstr` 옵션을 사용해 이러한 표현을 재정의할 수 있습니다.

```python
>>> arr = np.array([np.inf, np.nan, 0])
>>> with np.printoptions(nanstr="NAN", infstr="INF"):
...     print(arr)
[INF NAN  0.]
```

## 과학적 표기법 제어하기

기본적으로 NumPy는 다음과 같은 경우에 과학적 표기법을 사용합니다.

- 가장 작은 수의 절댓값이 `1e-4`보다 작은 경우, 또는
- 가장 작은 절댓값에 대한 가장 큰 절댓값의 비율이 `1e3`보다 큰 경우

  ```python
  >>> arr = np.array([0.00002, 210000.0, 3.14])
  >>> print(arr)
  [2.00e-05 2.10e+05 3.14e+00]
  ```

과학적 표기법을 억제하고 항상 고정소수점 표기법을 사용하려면 `suppress=True`로 설정하세요.

```python
>>> arr = np.array([0.00002, 210000.0, 3.14])
>>> with np.printoptions(suppress=True):
...     print(arr)
[     0.00002 210000.           3.14   ]
```

## 사용자 정의 서식 함수 적용하기

`formatter` 키워드를 사용해 특정 데이터 타입이나 모든 데이터 타입에 사용자 정의 서식 함수를 적용할 수 있습니다. 지원되는 형식 키에 대한 자세한 내용은 [`numpy.set_printoptions`](https://numpy.org/doc/2.5/reference/generated/numpy.set_printoptions.html#numpy.set_printoptions "(numpyref에서)")를 참고하세요.

예를 들어 사용자 정의 함수로 *datetime64* 값의 서식을 지정하려면 다음과 같이 합니다.

```python
>>> arr = np.array([np.datetime64("2025-01-01"), np.datetime64("2024-01-01")])
>>> with np.printoptions(formatter={"datetime":lambda x: f"(Year: {x.item().year}, Month: {x.item().month})"}):
...     print(arr)
[(Year: 2025, Month: 1) (Year: 2024, Month: 1)]
```
