<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.case_when.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.case_when

**Series.case_when(*caselist*)**
  조건이 True인 곳의 값을 바꿉니다.

  대체는 순서대로 수행됩니다. 각 요소에 대해 처음으로 True로 평가되는 조건이 사용할 값을 결정합니다. 이는 SQL `CASE WHEN` 표현식의 의미 체계와 같습니다. 일치하는 조건이 없으면 원래 값을 유지합니다.

  버전 2.2.0에 추가.

  **매개변수:**
    **caselist : 조건과 기대하는 대체값으로 이루어진 튜플의 리스트입니다**
      `(condition0, replacement0)`, `(condition1, replacement1)`, … 형태를 취합니다. `condition`은 1차원 불리언 배열형 객체이거나 콜러블이어야 합니다. `condition`이 콜러블이면 Series에 대해 계산되며 불리언 Series나 배열을 반환해야 합니다. 콜러블은 입력 Series를 변경해서는 안 됩니다(다만 pandas는 이를 확인하지 않습니다). `replacement`는 1차원 배열형 객체, 스칼라 또는 콜러블이어야 합니다. `replacement`가 콜러블이면 Series에 대해 계산되며 스칼라나 Series를 반환해야 합니다. 콜러블은 입력 Series를 변경해서는 안 됩니다(다만 pandas는 이를 확인하지 않습니다).

  **반환값:**
    **Series**
      제공한 조건에 따라 값이 대체된 새 Series입니다.

  더 보기

  **[`Series.mask`](https://pandas.pydata.org/docs/reference/api/pandas.Series.mask.html)**
    조건이 True인 곳의 값을 바꿉니다.

  예제

  ```python
  >>> c = pd.Series([6, 7, 8, 9], name="c")
  >>> a = pd.Series([0, 0, 1, 2])
  >>> b = pd.Series([0, 3, 4, 5])
  ```

  ```python
  >>> c.case_when(
  ...     caselist=[
  ...         (a.gt(0), a),  # condition, replacement
  ...         (b.gt(0), b),
  ...     ]
  ... )
  0    6
  1    3
  2    1
  3    2
  Name: c, dtype: int64
  ```
