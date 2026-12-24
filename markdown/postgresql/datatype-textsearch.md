<!-- 원문: https://www.postgresql.org/docs/19/datatype-textsearch.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 8.11. 텍스트 검색 타입 {#DATATYPE-TEXTSEARCH}

PostgreSQL은 자연어 *문서*의 모음을 검색하여 *쿼리*와 가장 잘 일치하는 문서를 찾는 작업인 전문 검색을 지원하도록 설계된 두 가지 데이터 타입을 제공합니다. `tsvector` 타입은 텍스트 검색에 최적화된 형식으로 문서를 표현하고, `tsquery` 타입은 마찬가지로 텍스트 쿼리를 표현합니다. [12장](textsearch.md)에서 이 기능을 자세히 설명하고, [9.13절](functions-textsearch.md)에서 관련 함수와 연산자를 요약합니다.

## 8.11.1. `tsvector` {#DATATYPE-TSVECTOR}

`tsvector` 값은 서로 다른 *어휘소*(lexeme)의 정렬된 목록입니다. 어휘소는 같은 단어의 여러 변형을 병합하기 위해 *정규화*된 단어입니다(자세한 내용은 [12장](textsearch.md) 참고). 다음 예제에 나온 것처럼 입력하는 동안 정렬과 중복 제거가 자동으로 수행됩니다.

```text
SELECT 'a fat cat sat on a mat and ate a fat rat'::tsvector;
                      tsvector
----------------------------------------------------
 'a' 'and' 'ate' 'cat' 'fat' 'mat' 'on' 'rat' 'sat'
```

공백이나 구두점이 들어 있는 어휘소를 나타내려면 따옴표로 묶습니다.

```text
SELECT $$the lexeme '    ' contains spaces$$::tsvector;
                 tsvector
-------------------------------------------
 '    ' 'contains' 'lexeme' 'spaces' 'the'
```

(리터럴 안에서 따옴표를 두 번 써야 하는 혼란을 피하기 위해 이 예제와 다음 예제에서는 달러 인용 문자열 리터럴을 사용합니다.) 안에 포함된 따옴표와 백슬래시는 두 번 써야 합니다.

```text
SELECT $$the lexeme 'Joe''s' contains a quote$$::tsvector;
                    tsvector
------------------------------------------------
 'Joe''s' 'a' 'contains' 'lexeme' 'quote' 'the'
```

선택적으로 어휘소에 정수 *위치*를 붙일 수 있습니다.

```text
SELECT 'a:1 fat:2 cat:3 sat:4 on:5 a:6 mat:7 and:8 ate:9 a:10 fat:11 rat:12'::tsvector;
                                  tsvector
-------------------------------------------------------------------​------------
 'a':1,6,10 'and':8 'ate':9 'cat':3 'fat':2,11 'mat':7 'on':5 'rat':12 'sat':4
```

위치는 보통 문서에서 원본 단어의 위치를 나타냅니다. 위치 정보는 *근접도 순위 지정*에 사용할 수 있습니다. 위치 값의 범위는 1부터 16383까지이며, 더 큰 수는 조용히 16383으로 설정됩니다. 같은 어휘소의 중복된 위치는 버려집니다.

위치가 있는 어휘소에는 `A`, `B`, `C`, `D` 가운데 하나인 *가중치*를 레이블로 더 붙일 수 있습니다. `D`는 기본값이므로 출력에 표시되지 않습니다.

```text
SELECT 'a:1A fat:2B,4C cat:5D'::tsvector;
          tsvector
----------------------------
 'a':1A 'cat':5 'fat':2B,4C
```

가중치는 보통 제목의 단어를 본문의 단어와 다르게 표시하는 것처럼 문서 구조를 반영하는 데 사용합니다. 텍스트 검색 순위 함수는 서로 다른 가중치 표시에 서로 다른 우선순위를 할당할 수 있습니다.

`tsvector` 타입 자체는 단어를 정규화하지 않는다는 점을 이해하는 것이 중요합니다. 주어진 단어가 애플리케이션에 맞게 적절히 정규화되어 있다고 가정합니다. 예를 들면 다음과 같습니다.

```text
SELECT 'The Fat Rats'::tsvector;
      tsvector
--------------------
 'Fat' 'Rats' 'The'
```

대부분의 영어 텍스트 검색 애플리케이션에서 위의 단어들은 정규화되지 않은 것으로 간주되지만, `tsvector`는 상관하지 않습니다. 원시 문서 텍스트는 보통 `to_tsvector`를 거쳐 검색에 맞게 단어를 적절히 정규화해야 합니다.

```text
SELECT to_tsvector('english', 'The Fat Rats');
   to_tsvector
-----------------
 'fat':2 'rat':3
```

역시 자세한 내용은 [12장](textsearch.md)을 참고하세요.

## 8.11.2. `tsquery` {#DATATYPE-TSQUERY}

`tsquery` 값은 검색할 어휘소를 저장하며, 불리언 연산자 `&`(AND), `|`(OR), `!`(NOT)과 구문 검색 연산자 `<->`(FOLLOWED BY)를 사용하여 어휘소를 결합할 수 있습니다. FOLLOWED BY 연산자의 변형인 `<N>`도 있으며, 여기에서 `N`은 검색하는 두 어휘소 사이의 거리를 지정하는 정수 상수입니다. `<->`는 `<1>`과 동등합니다.

괄호를 사용하여 이 연산자들의 그룹화를 강제할 수 있습니다. 괄호가 없으면 `!`(NOT)가 가장 강하게 결합하고, 그다음으로 `<->`(FOLLOWED BY), 그다음으로 `&`(AND)가 결합하며, `|`(OR)이 가장 약하게 결합합니다.

몇 가지 예는 다음과 같습니다.

```text
SELECT 'fat & rat'::tsquery;
    tsquery
---------------
 'fat' & 'rat'

SELECT 'fat & (rat | cat)'::tsquery;
          tsquery
---------------------------
 'fat' & ( 'rat' | 'cat' )

SELECT 'fat & rat & ! cat'::tsquery;
        tsquery
------------------------
 'fat' & 'rat' & !'cat'
```

선택적으로 `tsquery`의 어휘소에 하나 이상의 가중치 문자를 레이블로 붙일 수 있습니다. 그러면 그 가중치 가운데 하나를 가진 `tsvector` 어휘소하고만 일치하도록 제한됩니다.

```text
SELECT 'fat:ab & cat'::tsquery;
    tsquery
------------------
 'fat':AB & 'cat'
```

또한 `tsquery`의 어휘소에 `*` 레이블을 붙여 접두사 매칭을 지정할 수 있습니다.

```text
SELECT 'super:*'::tsquery;
  tsquery
-----------
 'super':*
```

이 쿼리는 `tsvector`에서 "super"로 시작하는 모든 단어와 일치합니다.

어휘소의 인용 규칙은 앞에서 `tsvector`의 어휘소에 대해 설명한 것과 같습니다. `tsvector`와 마찬가지로 필요한 단어 정규화는 `tsquery` 타입으로 변환하기 전에 수행해야 합니다. 이런 정규화를 수행하는 데는 `to_tsquery` 함수가 편리합니다.

```text
SELECT to_tsquery('Fat:ab & Cats');
    to_tsquery
------------------
 'fat':AB & 'cat'
```

`to_tsquery`는 접두사를 다른 단어와 같은 방식으로 처리하므로 다음 비교가 참을 반환한다는 점에 유의하세요.

```text
SELECT to_tsvector( 'postgraduate' ) @@ to_tsquery( 'postgres:*' );
 ?column?
----------
 t
```

`postgres`는 `postgr`로 어간이 추출되고,

```text
SELECT to_tsvector( 'postgraduate' ), to_tsquery( 'postgres:*' );
  to_tsvector  | to_tsquery
---------------+------------
 'postgradu':1 | 'postgr':*
```

이것이 `postgraduate`의 어간 추출 형식과 일치하기 때문입니다.
