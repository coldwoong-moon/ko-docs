<!-- 원문: https://www.postgresql.org/docs/19/dict-int.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.12. dict_int: 정수용 예제 전문 검색 사전 {#DICT-INT}

`dict_int`는 전문 검색을 위한 추가 사전 템플릿의 예입니다. 이 예제 사전의 동기는 정수(부호 있는 정수와 부호 없는 정수)의 인덱싱을 제어하여, 그런 숫자를 인덱싱할 수 있게 하면서도 검색 성능에 크게 영향을 주는 고유 단어 수의 과도한 증가를 막는 것입니다.

이 모듈은 "신뢰할 수 있는" 것으로 간주됩니다. 즉 현재 데이터베이스에 대한 `CREATE` 권한이 있는 슈퍼유저가 아닌 사용자도 설치할 수 있습니다.

## F.12.1. 구성 {#DICT-INT-CONFIG}

이 사전은 세 가지 옵션을 받습니다.

-   `maxlen` 매개변수는 정수 단어에 허용되는 최대 자릿수를 지정합니다. 기본값은 6입니다.

-   `rejectlong` 매개변수는 길이를 초과하는 정수를 자를지 무시할지를 지정합니다. `rejectlong`이 `false`(기본값)이면 사전은 정수의 처음 `maxlen`자리를 반환합니다. `rejectlong`이 `true`이면 사전은 길이를 초과하는 정수를 불용어로 취급하므로 인덱싱되지 않습니다. 이는 그러한 정수를 검색할 수 없다는 의미이기도 하다는 점에 유의하세요.

-   `absval` 매개변수는 정수 단어에서 앞에 붙은 "`+`"나 "`-`" 부호를 제거할지를 지정합니다. 기본값은 `false`입니다. `true`이면 `maxlen`을 적용하기 전에 부호를 제거합니다.

## F.12.2. 사용법 {#DICT-INT-USAGE}

`dict_int` 확장을 설치하면 텍스트 검색 템플릿 `intdict_template`과 이를 바탕으로 기본 매개변수를 가진 사전 `intdict`가 생성됩니다. 매개변수를 변경할 수 있습니다. 예를 들면 다음과 같습니다.

```text
mydb# ALTER TEXT SEARCH DICTIONARY intdict (MAXLEN = 4, REJECTLONG = true);
ALTER TEXT SEARCH DICTIONARY
```

또는 템플릿을 바탕으로 새 사전을 생성할 수도 있습니다.

사전을 테스트하려면 다음과 같이 해 볼 수 있습니다.

```text
mydb# SELECT ts_lexize('intdict', '12345678');
 ts_lexize
-----------
 {123456}
```

하지만 실제 사용에서는 [12장](textsearch.md)에서 설명하는 것처럼 텍스트 검색 구성에 포함하게 됩니다. 이는 다음과 같은 모습일 수 있습니다.

```sql
ALTER TEXT SEARCH CONFIGURATION english
    ALTER MAPPING FOR int, uint WITH intdict;
```
