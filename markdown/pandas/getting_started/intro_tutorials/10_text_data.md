<!-- 원문: https://pandas.pydata.org/docs/getting_started/intro_tutorials/10_text_data.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

```ipython
In [1]: import pandas as pd
```

이 튜토리얼에서 사용하는 데이터:

- 타이타닉 데이터

  이 튜토리얼은 CSV로 저장된 타이타닉 데이터셋을 사용합니다. 데이터는 다음 열로 이루어져 있습니다.

  - PassengerId: 각 승객의 ID.
  - Survived: 승객의 생존 여부. `0`은 아니요, `1`은 예입니다.
  - Pclass: 3가지 티켓 등급 중 하나. 등급 `1`, 등급 `2`, 등급 `3`이 있습니다.
  - Name: 승객의 이름.
  - Sex: 승객의 성별.
  - Age: 승객의 나이(세).
  - SibSp: 함께 탑승한 형제자매 또는 배우자의 수.
  - Parch: 함께 탑승한 부모 또는 자녀의 수.
  - Ticket: 승객의 티켓 번호.
  - Fare: 요금.
  - Cabin: 승객의 객실 번호.
  - Embarked: 승선한 항구.[원시 데이터로 이동](https://github.com/pandas-dev/pandas/raw/main/doc/data/titanic.csv)

  ```ipython
  In [2]: titanic = pd.read_csv("data/titanic.csv")

  In [3]: titanic.head()
  Out[3]: 
     PassengerId  Survived  Pclass  ...     Fare Cabin Embarked
  0            1         0       3  ...   7.2500   NaN        S
  1            2         1       1  ...  71.2833   C85        C
  2            3         1       3  ...   7.9250   NaN        S
  3            4         1       1  ...  53.1000  C123        S
  4            5         0       3  ...   8.0500   NaN        S

  [5 rows x 12 columns]
  ```

# 텍스트 데이터를 어떻게 조작하나요?

- 모든 이름의 문자를 소문자로 만듭니다.

  ```ipython
  In [4]: titanic["Name"].str.lower()
  Out[4]: 
  0                                braund, mr. owen harris
  1      cumings, mrs. john bradley (florence briggs th...
  2                                  heikkinen, miss laina
  3           futrelle, mrs. jacques heath (lily may peel)
  4                               allen, mr. william henry
                               ...                        
  886                                montvila, rev. juozas
  887                          graham, miss margaret edith
  888              johnston, miss catherine helen "carrie"
  889                                behr, mr. karl howell
  890                                  dooley, mr. patrick
  Name: Name, Length: 891, dtype: str
  ```

  `Name` 열의 각 문자열을 소문자로 만들려면 `Name` 열을 선택하고([데이터 선택 튜토리얼](03_subset_data.md#min-tut-03-subset) 참고), `str` 접근자를 붙인 다음 `lower` 메서드를 적용합니다. 그러면 각 문자열이 요소별로 변환됩니다.

[시계열 튜토리얼](09_timeseries.md#min-tut-09-timeseries)의 datetime 객체에 `dt` 접근자가 있는 것과 비슷하게, `str` 접근자를 사용하면 여러 문자열 전용 메서드를 사용할 수 있습니다. 이 메서드들의 이름은 일반적으로 단일 요소에 대한 대응하는 내장 문자열 메서드와 같지만, 열의 각 값에 요소별로 적용됩니다([요소별 계산](05_add_columns.md#min-tut-05-columns)을 기억하시나요?).

- 쉼표 앞부분을 추출해 승객의 성을 담은 새 열 `Surname`을 만듭니다.

  ```ipython
  In [5]: titanic["Name"].str.split(",")
  Out[5]: 
  0                             [Braund,  Mr. Owen Harris]
  1      [Cumings,  Mrs. John Bradley (Florence Briggs ...
  2                               [Heikkinen,  Miss Laina]
  3        [Futrelle,  Mrs. Jacques Heath (Lily May Peel)]
  4                            [Allen,  Mr. William Henry]
                               ...                        
  886                             [Montvila,  Rev. Juozas]
  887                       [Graham,  Miss Margaret Edith]
  888           [Johnston,  Miss Catherine Helen "Carrie"]
  889                             [Behr,  Mr. Karl Howell]
  890                               [Dooley,  Mr. Patrick]
  Name: Name, Length: 891, dtype: object
  ```

  [`Series.str.split()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.split.html#pandas.Series.str.split "(pandasref에서)") 메서드를 사용하면 각 값이 2개 요소의 리스트로 반환됩니다. 첫 번째 요소는 쉼표 앞부분이고 두 번째 요소는 쉼표 뒷부분입니다.

  ```ipython
  In [6]: titanic["Surname"] = titanic["Name"].str.split(",").str.get(0)

  In [7]: titanic["Surname"]
  Out[7]: 
  0         Braund
  1        Cumings
  2      Heikkinen
  3       Futrelle
  4          Allen
           ...    
  886     Montvila
  887       Graham
  888     Johnston
  889         Behr
  890       Dooley
  Name: Surname, Length: 891, dtype: object
  ```

  성을 나타내는 첫 부분(요소 0)만 필요하므로, 다시 `str` 접근자를 사용하고 [`Series.str.get()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.get.html#pandas.Series.str.get "(pandasref에서)")을 적용해 해당 부분을 추출할 수 있습니다. 실제로 이 문자열 함수들을 이어 붙여 여러 함수를 한 번에 결합할 수 있습니다!

사용자 안내서로 이동

문자열의 일부를 추출하는 방법에 관한 자세한 정보는 사용자 안내서의 [문자열 나누기와 바꾸기](../../user_guide/text.md#text-split) 절에서 볼 수 있습니다.

- 타이타닉에 탑승한 백작 부인의 승객 데이터를 추출합니다.

  ```ipython
  In [8]: titanic["Name"].str.contains("Countess")
  Out[8]: 
  0      False
  1      False
  2      False
  3      False
  4      False
         ...  
  886    False
  887    False
  888    False
  889    False
  890    False
  Name: Name, Length: 891, dtype: bool
  ```

  ```ipython
  In [9]: titanic[titanic["Name"].str.contains("Countess")]
  Out[9]: 
       PassengerId  Survived  Pclass  ... Cabin Embarked Surname
  759          760         1       1  ...   B77        S  Rothes

  [1 rows x 13 columns]
  ```

  (*그의 이야기가 궁금하신가요? 다음을 참고하세요:* [Wikipedia](https://en.wikipedia.org/wiki/No%C3%ABl_Leslie,_Countess_of_Rothes)*!*)

  문자열 메서드 [`Series.str.contains()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.contains.html#pandas.Series.str.contains "(pandasref에서)")는 `Name` 열의 각 값에 대해 문자열에 `Countess`라는 단어가 들어 있는지 확인하고, 각 값에 대해 `True`(`Countess`가 이름의 일부임) 또는 `False`(`Countess`가 이름의 일부가 아님)를 반환합니다. 이 출력은 [데이터 부분 선택 튜토리얼](03_subset_data.md#min-tut-03-subset)에서 소개한 조건부(불리언) 인덱싱으로 데이터를 부분 선택하는 데 사용할 수 있습니다. 타이타닉에는 백작 부인이 한 명뿐이었으므로 결과로 한 행을 얻습니다.

참고

[`Series.str.contains()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.contains.html#pandas.Series.str.contains "(pandasref에서)")와 [`Series.str.extract()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.extract.html#pandas.Series.str.extract "(pandasref에서)") 메서드는 [정규 표현식](https://docs.python.org/3/library/re.html)을 받으므로 더 강력한 문자열 추출도 지원하지만, 이는 이 튜토리얼의 범위를 벗어납니다.

사용자 안내서로 이동

문자열의 일부를 추출하는 방법에 관한 자세한 정보는 사용자 안내서의 [문자열 일치와 추출](../../user_guide/text.md#text-extract) 절에서 볼 수 있습니다.

- 타이타닉 승객 중 이름이 가장 긴 사람은 누구인가요?

  ```ipython
  In [10]: titanic["Name"].str.len()
  Out[10]: 
  0      23
  1      51
  2      21
  3      44
  4      24
         ..
  886    21
  887    27
  888    39
  889    21
  890    19
  Name: Name, Length: 891, dtype: int64
  ```

  가장 긴 이름을 찾으려면 먼저 `Name` 열의 각 이름의 길이를 구해야 합니다. pandas 문자열 메서드를 사용하면 [`Series.str.len()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.len.html#pandas.Series.str.len "(pandasref에서)") 함수가 각 이름에 개별적으로(요소별로) 적용됩니다.

  ```ipython
  In [11]: titanic["Name"].str.len().idxmax()
  Out[11]: 307
  ```

  다음으로 테이블에서 이름 길이가 가장 긴 위치, 가급적이면 인덱스 레이블을 구해야 합니다. [`idxmax()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.idxmax.html#pandas.Series.idxmax "(pandasref에서)") 메서드가 바로 그 일을 합니다. 이는 문자열 메서드가 아니고 정수에 적용되므로 `str`을 사용하지 않습니다.

  ```ipython
  In [12]: titanic.loc[titanic["Name"].str.len().idxmax(), "Name"]
  Out[12]: 'Penasco y Castellana, Mrs. Victor de Satode (Maria Josefa Perez de Soto y Vallejo)'
  ```

  행의 인덱스 이름(`307`)과 열(`Name`)을 바탕으로, [부분 선택 튜토리얼](03_subset_data.md#min-tut-03-subset)에서 소개한 `loc` 연산자를 사용해 선택할 수 있습니다.

- “Sex” 열에서 “male” 값은 “M”으로, “female” 값은 “F”로 바꿉니다.

  ```ipython
  In [13]: titanic["Sex_short"] = titanic["Sex"].replace({"male": "M", "female": "F"})

  In [14]: titanic["Sex_short"]
  Out[14]: 
  0      M
  1      F
  2      F
  3      F
  4      M
        ..
  886    M
  887    F
  888    F
  889    M
  890    M
  Name: Sex_short, Length: 891, dtype: str
  ```

  [`replace()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.replace.html#pandas.Series.replace "(pandasref에서)")는 문자열 메서드는 아니지만, 매핑이나 어휘를 사용해 특정 값을 변환하는 편리한 방법을 제공합니다. 매핑 `{from: to}`를 정의하는 `dictionary`가 필요합니다.

경고

특정 문자 집합을 바꾸는 [`replace()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.str.replace.html#pandas.Series.str.replace "(pandasref에서)") 메서드도 있습니다. 그러나 여러 값의 매핑이 있을 때는 다음과 같이 됩니다.

```python
titanic["Sex_short"] = titanic["Sex"].str.replace("female", "F")
titanic["Sex_short"] = titanic["Sex_short"].str.replace("male", "M")
```

이는 번거롭고 실수하기 쉽습니다. 이 두 문장을 반대 순서로 적용하면 어떤 일이 일어날지 생각해 보세요(또는 직접 시도해 보세요).

#### 기억하기

- 문자열 메서드는 `str` 접근자로 사용할 수 있습니다.
- 문자열 메서드는 요소별로 동작하며 조건부 인덱싱에 사용할 수 있습니다.
- `replace` 메서드는 주어진 딕셔너리에 따라 값을 변환하는 편리한 메서드입니다.

사용자 안내서로 이동

전체 개요는 사용자 안내서의 [텍스트 데이터 다루기](../../user_guide/text.md#text) 페이지에 있습니다.
