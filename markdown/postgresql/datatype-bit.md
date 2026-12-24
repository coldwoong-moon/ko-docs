<!-- 원문: https://www.postgresql.org/docs/19/datatype-bit.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 8.10. 비트 문자열 타입 {#DATATYPE-BIT}

비트 문자열은 1과 0으로 이루어진 문자열입니다. 비트 마스크를 저장하거나 시각화하는 데 사용할 수 있습니다. SQL 비트 타입은 `bit(n)`과 `bit varying(n)` 두 가지이며, 여기에서 `n`은 양의 정수입니다.

`bit` 타입 데이터는 길이 `n`과 정확히 일치해야 합니다. 더 짧거나 긴 비트 문자열을 저장하려고 하면 오류입니다. `bit varying` 데이터는 최대 길이 `n`까지의 가변 길이이며, 더 긴 문자열은 거부됩니다. 길이 없이 `bit`를 쓰면 `bit(1)`과 동등하고, 길이 지정 없는 `bit varying`은 길이 제한이 없음을 의미합니다.

!!! note "Note"

    비트 문자열 값을 `bit(n)`으로 명시적으로 캐스트하면 오류 없이 정확히 `n`비트가 되도록 오른쪽이 잘리거나 0으로 채워집니다. 마찬가지로 비트 문자열 값을 `bit varying(n)`으로 명시적으로 캐스트하면 `n`비트보다 긴 경우 오른쪽이 잘립니다.

비트 문자열 상수의 구문에 관한 정보는 [4.1.2.5절](sql-syntax-lexical.md#SQL-SYNTAX-BIT-STRINGS)을 참고하세요. 비트 논리 연산자와 문자열 조작 함수를 사용할 수 있습니다. [9.6절](functions-bitstring.md)을 참고하세요.

**예제 8.3. 비트 문자열 타입 사용하기**

```text
CREATE TABLE test (a BIT(3), b BIT VARYING(5));
INSERT INTO test VALUES (B'101', B'00');
INSERT INTO test VALUES (B'10', B'101');

ERROR:  bit string length 2 does not match type bit(3)

INSERT INTO test VALUES (B'10'::bit(3), B'101');
SELECT * FROM test;

  a  |  b
-----+-----
 101 | 00
 100 | 101
```

비트 문자열 값에는 8비트 그룹마다 1바이트가 필요하며, 문자열 길이에 따라 5바이트나 8바이트의 오버헤드가 추가됩니다(하지만 [8.3절](datatype-character.md)에서 문자열에 대해 설명한 것처럼 긴 값은 압축되거나 행 외부로 옮겨질 수 있습니다).
