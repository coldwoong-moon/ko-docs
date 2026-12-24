<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sample.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.sample

**DataFrame.sample(*n=None*, *frac=None*, *replace=False*, *weights=None*, *random_state=None*, *axis=None*, *ignore_index=False*)**
  객체의 축에서 항목의 무작위 표본을 반환합니다.

  재현성을 위해 random_state를 사용할 수 있습니다.

  **매개변수:**
    **n : int, optional**
      축에서 반환할 항목의 수입니다. frac과 함께 사용할 수 없습니다. frac = None이면 기본값은 1입니다.

    **frac : float, optional**
      반환할 축 항목의 비율입니다. n과 함께 사용할 수 없습니다.

    **replace : bool, default False**
      같은 행을 두 번 이상 표본으로 추출하는 것을 허용할지 여부입니다.

    **weights : str 또는 ndarray 유사 객체, optional**
      기본값 `None`이면 같은 확률 가중치를 사용합니다. Series를 전달하면 인덱스를 기준으로 대상 객체와 정렬(맞춤)합니다. weights의 인덱스 값 중 표본 추출 대상 객체에 없는 값은 무시하고, 표본 추출 대상 객체의 인덱스 값 중 weights에 없는 값에는 가중치 0을 할당합니다. DataFrame에서 호출하면 axis = 0일 때 열 이름을 받을 수 있습니다. weights가 Series가 아니면 표본을 추출하는 축과 길이가 같아야 합니다. 가중치의 합이 1이 아니면 합이 1이 되도록 정규화합니다. weights 열의 결측값은 0으로 취급합니다. 무한대 값은 허용되지 않습니다. replace = False이면 편향된 결과를 피하기 위해 `(n * max(weights) / sum(weights)) > 1`을 허용하지 않습니다. 자세한 내용은 아래 참고 사항을 참고하세요.

    **random_state : int, array-like, BitGenerator, np.random.RandomState, np.random.Generator, optional**
      int, 배열형 객체 또는 BitGenerator이면 난수 생성기의 시드입니다. np.random.RandomState나 np.random.Generator이면 주어진 그대로 사용합니다. 기본값 `None`이면 np.random의 현재 상태로 표본을 추출합니다.

    **axis : {0 or ‘index’, 1 or ‘columns’, None}, default None**
      표본을 추출할 축입니다. 축 번호나 이름을 받습니다. 기본값은 주어진 데이터 타입의 통계 축입니다. Series에서는 이 매개변수를 사용하지 않으며 기본값은 None입니다.

    **ignore_index : bool, default False**
      True이면 결과 인덱스에 0, 1, …, n - 1 레이블이 붙습니다.

  **반환값:**
    **Series 또는 DataFrame**
      호출한 객체에서 무작위로 추출한 n개 항목을 담은, 호출한 객체와 같은 타입의 새 객체입니다.

  더 보기

  **[`DataFrameGroupBy.sample`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.sample.html#pandas.api.typing.DataFrameGroupBy.sample "(pandasref에서)")**
    DataFrame 객체의 각 그룹에서 무작위 표본을 생성합니다.

  **[`SeriesGroupBy.sample`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.sample.html#pandas.api.typing.SeriesGroupBy.sample "(pandasref에서)")**
    Series 객체의 각 그룹에서 무작위 표본을 생성합니다.

  **[`numpy.random.choice`](https://numpy.org/doc/stable/reference/generated/numpy.random.choice.html#numpy.random.choice "(numpyref에서)")**
    주어진 1차원 NumPy 배열에서 무작위 표본을 생성합니다.

  비고

  frac > 1이면 replacement를 True로 설정해야 합니다.

  replace = False이면 `(n * max(weights) / sum(weights)) > 1`을 허용하지 않습니다. 결과가 편향되기 때문입니다. 예를 들어 가중치가 [100, 1, 1]인 항목에서 비복원으로 2개를 추출하면 마지막 두 항목이 1/102이 아니라 1/2의 확률로 나옵니다. 이는 요소가 3개인 Series에서 비복원으로 n=4를 지정하는 것과 비슷합니다.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "num_legs": [2, 4, 8, 0],
  ...         "num_wings": [2, 0, 0, 0],
  ...         "num_specimen_seen": [10, 2, 1, 8],
  ...     },
  ...     index=["falcon", "dog", "spider", "fish"],
  ... )
  >>> df
          num_legs  num_wings  num_specimen_seen
  falcon         2          2                 10
  dog            4          0                  2
  spider         8          0                  1
  fish           0          0                  8
  ```

  `Series` `df['num_legs']`에서 무작위 요소 3개를 추출합니다. 예제의 재현성을 보장하기 위해 random_state를 사용한다는 점에 유의하세요.

  ```python
  >>> df["num_legs"].sample(n=3, random_state=1)
  fish      0
  spider    8
  falcon    2
  Name: num_legs, dtype: int64
  ```

  `DataFrame`에서 복원 추출한 50% 무작위 표본입니다.

  ```python
  >>> df.sample(frac=0.5, replace=True, random_state=1)
        num_legs  num_wings  num_specimen_seen
  dog          4          0                  2
  fish         0          0                  8
  ```

  `DataFrame`에서 복원 추출한 업샘플링 표본입니다. frac 매개변수가 1보다 크면 replace 매개변수가 True여야 한다는 점에 유의하세요.

  ```python
  >>> df.sample(frac=2, replace=True, random_state=1)
          num_legs  num_wings  num_specimen_seen
  dog            4          0                  2
  fish           0          0                  8
  falcon         2          2                 10
  falcon         2          2                 10
  fish           0          0                  8
  dog            4          0                  2
  fish           0          0                  8
  dog            4          0                  2
  ```

  DataFrame 열을 가중치로 사용합니다. num_specimen_seen 열의 값이 큰 행일수록 표본으로 추출될 가능성이 높습니다.

  ```python
  >>> df.sample(n=2, weights="num_specimen_seen", random_state=1)
          num_legs  num_wings  num_specimen_seen
  falcon         2          2                 10
  fish           0          0                  8
  ```
