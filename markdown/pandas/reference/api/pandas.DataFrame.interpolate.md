<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.interpolate.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.interpolate

**DataFrame.interpolate(*method='linear'*, *, *axis=0*, *limit=None*, *inplace=False*, *limit_direction=None*, *limit_area=None*, *kwargs*)**
  보간 방법을 사용해 NaN 값을 채웁니다.

  MultiIndex가 있는 DataFrame/Series에서는 `method='linear'`만 지원된다는 점에 유의하세요.

  **매개변수:**
    **method : str, default ‘linear’**
      사용할 보간 기법입니다. 다음 중 하나입니다.

      - ‘linear’: 인덱스를 무시하고 값의 간격이 균등한 것으로 취급합니다. MultiIndex에서 지원되는 유일한 메서드입니다.
      - ‘time’: 일 단위 이상의 해상도를 가진 데이터에서 주어진 간격 길이를 보간합니다. 관측값 사이의 시간 간격을 기준으로 값을 보간합니다.
      - ‘index’: 보간할 때 DataFrame 인덱스의 숫자 값을 사용해 결측값을 선형으로 계산합니다.
      - ‘values’: DataFrame의 숫자 값을 기준으로 보간하며, 값이 인덱스를 따라 균등한 간격으로 놓인 것으로 취급합니다.
      - ‘nearest’, ‘zero’, ‘slinear’, ‘quadratic’, ‘cubic’, ‘barycentric’, ‘polynomial’: scipy.interpolate.interp1d에 전달됩니다. 반면 ‘spline’은 scipy.interpolate.UnivariateSpline에 전달됩니다. 이러한 메서드는 인덱스의 숫자 값을 사용합니다. ‘polynomial’과 ‘spline’은 모두 order(int)도 지정해야 합니다. 예: `df.interpolate(method='polynomial', order=5)`. pandas의 slinear 메서드는 pandas의 1차 spline이 아니라 SciPy의 1차 spline을 가리킨다는 점에 유의하세요.
      - ‘krogh’, ‘piecewise_polynomial’, ‘spline’, ‘pchip’, ‘akima’, ‘cubicspline’: 비슷한 이름의 SciPy 보간 메서드를 감싼 래퍼입니다. Notes를 참고하세요.
      - ‘from_derivatives’: scipy.interpolate.BPoly.from_derivatives를 가리킵니다.

    **axis : {0 or ‘index’, 1 or ‘columns’, None}, default None**
      보간할 축입니다. Series에서는 이 매개변수를 사용하지 않으며 기본값은 0입니다.

    **limit : int, optional**
      채울 연속된 NaN의 최대 개수입니다. 즉, 연속된 NaN이 이 개수보다 많은 간격은 `limit_direction`이 지정한 방향에서부터 일부만 채워집니다. 0보다 커야 합니다.

    **inplace : bool, default False**
      가능하면 데이터를 제자리에서 갱신합니다.

    **limit_direction : {‘forward’, ‘backward’, ‘both’}, optional, default ‘forward’**
      연속된 NaN을 이 방향으로 채웁니다.

    **limit_area : {None, ‘inside’, ‘outside’}, default None**
      유효한 값에 대한 상대적 위치를 기준으로 채울 NaN을 제한합니다.

      - `None`: 채우기를 제한하지 않습니다.
      - ‘inside’: 유효한 값으로 둘러싸인 NaN만 채웁니다(보간).
      - ‘outside’: 유효한 값 바깥의 NaN만 채웁니다(외삽).

    **kwargs : optional**
      보간 함수에 전달할 키워드 인수입니다. 모든 메서드가 이를 사용하는 것은 아닙니다. `'linear'`, `'time'`, `'index'`, `'values'` 메서드는 NumPy를 사용하며 추가 키워드 인수(예: `left`와 `right`)를 무시합니다.

  **반환값:**
    **Series 또는 DataFrame**
      일부 또는 모든 `NaN` 값이 보간된, 호출한 객체와 같은 타입의 객체를 반환합니다.

  더 보기

  **[`fillna`](pandas.DataFrame.fillna.md#pandas.DataFrame.fillna "pandas.DataFrame.fillna")**
    여러 방법을 사용해 결측값을 채웁니다.

  **[`scipy.interpolate.Akima1DInterpolator`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.interpolate.Akima1DInterpolator.html)**
    조각별 3차 다항식입니다(Akima 보간기).

  **[`scipy.interpolate.BPoly.from_derivatives`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.interpolate.BPoly.from_derivatives.html)**
    번스타인 기저의 조각별 다항식입니다.

  **[`scipy.interpolate.interp1d`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.interpolate.interp1d.html)**
    1차원 함수를 보간합니다.

  **[`scipy.interpolate.KroghInterpolator`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.interpolate.KroghInterpolator.html)**
    다항식을 보간합니다(Krogh 보간기).

  **[`scipy.interpolate.PchipInterpolator`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.interpolate.PchipInterpolator.html)**
    PCHIP 1차원 단조 3차 보간입니다.

  **[`scipy.interpolate.CubicSpline`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.interpolate.CubicSpline.html)**
    3차 스플라인 데이터 보간기입니다.

  비고

  ‘krogh’, ‘piecewise_polynomial’, ‘spline’, ‘pchip’, ‘akima’ 메서드는 비슷한 이름의 해당 SciPy 구현을 감싼 래퍼입니다. 이들은 인덱스의 실제 숫자 값을 사용합니다. 동작에 대한 자세한 내용은 [SciPy 문서](https://docs.scipy.org/doc/scipy/reference/interpolate.html#univariate-interpolation)를 참고하세요.

  예제

  선형 보간으로 [`Series`](pandas.Series.md#pandas.Series "pandas.Series")의 `NaN`을 채웁니다.

  ```python
  >>> s = pd.Series([0, 1, np.nan, 3])
  >>> s
  0    0.0
  1    1.0
  2    NaN
  3    3.0
  dtype: float64
  >>> s.interpolate()
  0    0.0
  1    1.0
  2    2.0
  3    3.0
  dtype: float64
  ```

  다항식 보간이나 스플라인으로 Series의 `NaN`을 채웁니다. ‘polynomial’과 ‘spline’ 메서드는 모두 `order`(int)도 지정해야 합니다.

  ```python
  >>> s = pd.Series([0, 2, np.nan, 8])
  >>> s.interpolate(method="polynomial", order=2)
  0    0.000000
  1    2.000000
  2    4.666667
  3    8.000000
  dtype: float64
  ```

  선형 보간을 사용해 각 열을 따라 순방향으로(즉, 아래로 내려가며) DataFrame을 채웁니다.

  열 ‘a’의 마지막 항목은 보간에 사용할 다음 항목이 없으므로 다르게 보간된다는 점에 유의하세요. 열 ‘b’의 첫 번째 항목은 보간에 사용할 이전 항목이 없으므로 `NaN`으로 남는다는 점에 유의하세요.

  ```python
  >>> df = pd.DataFrame(
  ...     [
  ...         (0.0, np.nan, -1.0, 1.0),
  ...         (np.nan, 2.0, np.nan, np.nan),
  ...         (2.0, 3.0, np.nan, 9.0),
  ...         (np.nan, 4.0, -4.0, 16.0),
  ...     ],
  ...     columns=list("abcd"),
  ... )
  >>> df
       a    b    c     d
  0  0.0  NaN -1.0   1.0
  1  NaN  2.0  NaN   NaN
  2  2.0  3.0  NaN   9.0
  3  NaN  4.0 -4.0  16.0
  >>> df.interpolate(method="linear", limit_direction="forward", axis=0)
       a    b    c     d
  0  0.0  NaN -1.0   1.0
  1  1.0  2.0 -2.0   5.0
  2  2.0  3.0 -3.0   9.0
  3  2.0  4.0 -4.0  16.0
  ```

  다항식 보간을 사용합니다.

  ```python
  >>> df["d"].interpolate(method="polynomial", order=2)
  0     1.0
  1     4.0
  2     9.0
  3    16.0
  Name: d, dtype: float64
  ```
