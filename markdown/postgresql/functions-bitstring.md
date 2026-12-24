<!-- 원문: https://www.postgresql.org/docs/19/functions-bitstring.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.6. 비트 문자열 함수와 연산자 {#FUNCTIONS-BITSTRING}

이 절에서는 비트 문자열, 즉 `bit`와 `bit varying` 타입의 값을 검사하고 조작하는 함수와 연산자를 설명합니다. (이 표들에는 `bit` 타입만 언급되어 있지만 `bit varying` 타입의 값도 똑같이 사용할 수 있습니다.) 비트 문자열은 [표 9.1](functions-comparison.md#FUNCTIONS-COMPARISON-OP-TABLE)에 나온 일반적인 비교 연산자와 [표 9.14](#FUNCTIONS-BIT-STRING-OP-TABLE)에 나온 연산자를 지원합니다.

<a id="FUNCTIONS-BIT-STRING-OP-TABLE"></a>**표 9.14. 비트 문자열 연산자**

| 연산자<br>설명<br>예 |
| --- |
| `bit || bit` → `bit`<br>연결<br>`B'10001' || B'011'` → `10001011` |
| `bit & bit` → `bit`<br>비트 AND(입력의 길이가 같아야 함)<br>`B'10001' & B'01101'` → `00001` |
| `bit | bit` → `bit`<br>비트 OR(입력의 길이가 같아야 함)<br>`B'10001' | B'01101'` → `11101` |
| `bit # bit` → `bit`<br>비트 배타적 OR(입력의 길이가 같아야 함)<br>`B'10001' # B'01101'` → `11100` |
| `~ bit` → `bit`<br>비트 NOT<br>`~ B'10001'` → `01110` |
| `bit << integer` → `bit`<br>비트 왼쪽 시프트(문자열 길이가 보존됨)<br>`B'10001' << 3` → `01000` |
| `bit >> integer` → `bit`<br>비트 오른쪽 시프트(문자열 길이가 보존됨)<br>`B'10001' >> 2` → `00100` |

[표 9.15](#FUNCTIONS-BIT-STRING-TABLE)에 나온 것처럼 바이너리 문자열에 사용할 수 있는 함수 가운데 일부는 비트 문자열에도 사용할 수 있습니다.

<a id="FUNCTIONS-BIT-STRING-TABLE"></a>**표 9.15. 비트 문자열 함수**

| 함수<br>설명<br>예 |
| --- |
| `bit_count ( bit )` → `bigint`<br>비트 문자열에서 설정된 비트의 수를 반환합니다("popcount"라고도 함).<br>`bit_count(B'10111')` → `4` |
| `bit_length ( bit )` → `integer`<br>비트 문자열의 비트 수를 반환합니다.<br>`bit_length(B'10111')` → `5` |
| `length ( bit )` → `integer`<br>비트 문자열의 비트 수를 반환합니다.<br>`length(B'10111')` → `5` |
| `octet_length ( bit )` → `integer`<br>비트 문자열의 바이트 수를 반환합니다.<br>`octet_length(B'1011111011')` → `2` |
| `overlay ( bits bit PLACING newsubstring bit FROM start integer [ FOR count integer ] )` → `bit`<br>`bits`에서 `start`번째 비트부터 `count`개의 비트에 해당하는 부분 문자열을 `newsubstring`으로 바꿉니다. `count`를 생략하면 기본값은 `newsubstring`의 길이입니다.<br>`overlay(B'01010101010101010' PLACING B'11111' FROM 2 FOR 3)` → `0111110101010101010` |
| `position ( substring bit IN bits bit )` → `integer`<br>지정한 `substring`이 `bits` 안에서 처음 시작하는 인덱스를 반환하고, 없으면 0을 반환합니다.<br>`position(B'010' IN B'000001101011')` → `8` |
| `substring ( bits bit [ FROM start integer ] [ FOR count integer ] )` → `bit`<br>`bits`의 부분 문자열을 추출합니다. `start`를 지정하면 그 번째 비트부터 시작하고, `count`를 지정하면 그 개수의 비트 뒤에서 멈춥니다. `start`와 `count` 가운데 하나 이상을 제공해야 합니다.<br>`substring(B'110010111111' FROM 3 FOR 2)` → `00` |
| `get_bit ( bits bit, n integer )` → `integer`<br>비트 문자열에서 `n`번째 비트를 추출합니다. 첫 번째(가장 왼쪽) 비트가 비트 0입니다.<br>`get_bit(B'101010101010101010', 6)` → `1` |
| `set_bit ( bits bit, n integer, newvalue integer )` → `bit`<br>비트 문자열의 `n`번째 비트를 `newvalue`로 설정합니다. 첫 번째(가장 왼쪽) 비트가 비트 0입니다.<br>`set_bit(B'101010101010101010', 6, 0)` → `101010001010101010` |

또한 정수 값을 `bit` 타입으로, 또는 그 반대로 캐스트할 수 있습니다. 정수를 `bit(n)`으로 캐스트하면 가장 오른쪽 `n`비트가 복사됩니다. 정수를 정수 자체보다 넓은 비트 문자열로 캐스트하면 왼쪽이 부호 확장됩니다. 몇 가지 예는 다음과 같습니다.

```text
44::bit(10)                    0000101100
44::bit(3)                     100
cast(-44 AS bit(12))           111111010100
'1110'::bit(4)::integer        14
```

단순히 "bit"로 캐스트하는 것은 `bit(1)`로 캐스트하는 것을 의미하므로 정수의 최하위 비트만 나온다는 점에 유의하세요.
