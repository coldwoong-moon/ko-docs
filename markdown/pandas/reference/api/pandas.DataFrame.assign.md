<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.assign.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.assign

**DataFrame.assign(*kwargs*)**
  DataFrame에 새 열을 할당합니다.

  원래 열 전부와 새 열을 담은 새 객체를 반환합니다. 다시 할당한 기존 열은 덮어씁니다.

  **매개변수:**
    **kwargs : callable, Series, scalar, array-like, or dict**
      열 이름은 키워드입니다. 값이 콜러블이면 DataFrame에 대해 계산되어 새 열에 할당됩니다. 콜러블은 입력 DataFrame을 변경해서는 안 됩니다(다만 pandas가 이를 확인하지는 않습니다). 값이 콜러블이 아니면(예: Series, 스칼라, 배열, 딕셔너리) 그대로 할당됩니다. 정렬(맞춤)과 브로드캐스팅에 관한 자세한 내용은 참고 절을 확인하세요.

  **반환값:**
    **DataFrame**
      기존 열 전부에 새 열을 더한 새 DataFrame입니다.

  더 보기

  **[`DataFrame.loc`](pandas.DataFrame.loc.md#pandas.DataFrame.loc "pandas.DataFrame.loc")**
    레이블로 DataFrame의 부분집합을 선택합니다.

  **[`DataFrame.iloc`](pandas.DataFrame.iloc.md#pandas.DataFrame.iloc "pandas.DataFrame.iloc")**
    위치로 DataFrame의 부분집합을 선택합니다.

  비고

  같은 `assign` 안에서 여러 열을 할당할 수 있습니다. ‘**kwargs’에서 뒤에 오는 항목은 ‘df’에서 새로 만들거나 수정한 열을 참조할 수 있으며, 항목은 순서대로 계산되어 ‘df’에 할당됩니다. 콜러블이 아닌 값(Series, 배열, 스칼라)은 `DataFrame.__setitem__()`과 같은 정렬(맞춤) 및 브로드캐스팅 규칙을 따릅니다. 자세한 내용은 해당 메서드의 문서를 참고하세요.

  예제

  ```python
  >>> df = pd.DataFrame({"temp_c": [17.0, 25.0]}, index=["Portland", "Berkeley"])
  >>> df
            temp_c
  Portland    17.0
  Berkeley    25.0
  ```

  값이 df에 대해 평가되는 콜러블인 경우입니다.

  ```python
  >>> df.assign(temp_f=lambda x: x.temp_c * 9 / 5 + 32)
            temp_c  temp_f
  Portland    17.0    62.6
  Berkeley    25.0    77.0
  ```

  또는 기존 Series나 시퀀스를 직접 참조해 같은 동작을 얻을 수 있습니다.

  ```python
  >>> df.assign(temp_f=df["temp_c"] * 9 / 5 + 32)
            temp_c  temp_f
  Portland    17.0    62.6
  Berkeley    25.0    77.0
  ```

  또는 [`pandas.col()`](https://pandas.pydata.org/docs/reference/api/pandas.col.html#pandas.col "(pandasref에서)")을 사용할 수 있습니다.

  ```python
  >>> df.assign(temp_f=pd.col("temp_c") * 9 / 5 + 32)
            temp_c  temp_f
  Portland    17.0    62.6
  Berkeley    25.0    77.0
  ```

  같은 assign 안에서 여러 열을 만들면서, 그중 한 열이 같은 assign 안에 정의된 다른 열에 의존하게 할 수 있습니다.

  ```python
  >>> df.assign(
  ...     temp_f=lambda x: x["temp_c"] * 9 / 5 + 32,
  ...     temp_k=lambda x: (x["temp_f"] + 459.67) * 5 / 9,
  ... )
            temp_c  temp_f  temp_k
  Portland    17.0    62.6  290.15
  Berkeley    25.0    77.0  298.15
  ```

  딕셔너리 값은 키를 기준으로 DataFrame의 인덱스에 맞춰 정렬되며, 딕셔너리에 없는 인덱스 레이블은 NaN으로 채워집니다.

  ```python
  >>> df.assign(temp_k={"Portland": 290.15, "Berkeley": 298.15, "Seattle": 285.0})
            temp_c  temp_k
  Portland    17.0  290.15
  Berkeley    25.0  298.15
  ```
