<!-- 원문: https://www.postgresql.org/docs/19/textsearch-controls.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 12.3. 텍스트 검색 제어하기 {#TEXTSEARCH-CONTROLS}

전문 검색을 구현하려면 문서에서 `tsvector`를 만드는 함수와 사용자 쿼리에서 `tsquery`를 만드는 함수가 있어야 합니다. 또한 유용한 순서로 결과를 반환해야 하므로, 쿼리와의 관련성을 기준으로 문서를 비교하는 함수가 필요합니다. 결과를 보기 좋게 표시할 수 있는 것도 중요합니다. PostgreSQL은 이 모든 기능을 지원합니다.

## 12.3.1. 문서 구문 분석 {#TEXTSEARCH-PARSING-DOCUMENTS}

PostgreSQL은 문서를 `tsvector` 데이터 타입으로 변환하는 함수 `to_tsvector`를 제공합니다.

```text
to_tsvector([ config regconfig, ] document text) returns tsvector
```

`to_tsvector`는 텍스트 문서를 토큰으로 구문 분석하고, 토큰을 어휘소로 줄이며, 문서에서의 위치와 함께 어휘소를 나열하는 `tsvector`를 반환합니다. 문서는 지정된 텍스트 검색 구성이나 기본 텍스트 검색 구성에 따라 처리됩니다. 간단한 예는 다음과 같습니다.

```text
SELECT to_tsvector('english', 'a fat  cat sat on a mat - it ate a fat rats');
                  to_tsvector
-----------------------------------------------------
 'ate':9 'cat':3 'fat':2,11 'mat':7 'rat':12 'sat':4
```

위의 예제에서 결과 `tsvector`에는 단어 `a`, `on`, `it`이 들어 있지 않고, 단어 `rats`는 `rat`이 되었으며, 문장 부호 `-`는 무시되었음을 알 수 있습니다.

`to_tsvector` 함수는 내부적으로 문서 텍스트를 토큰으로 나누고 각 토큰에 타입을 할당하는 파서를 호출합니다. 각 토큰에 대해 사전([12.6절](textsearch-dictionaries.md)) 목록을 참조하며, 이 목록은 토큰 타입에 따라 달라질 수 있습니다. 토큰을 *인식하는* 첫 번째 사전이 토큰을 나타내는 하나 이상의 정규화된 *어휘소*를 내보냅니다. 예를 들어 사전 가운데 하나가 단어 `rats`가 `rat`의 복수형임을 인식했으므로 `rats`는 `rat`이 되었습니다. 일부 단어는 *불용어*([12.6.1절](textsearch-dictionaries.md#TEXTSEARCH-STOPWORDS))로 인식되며, 너무 자주 나타나 검색에 유용하지 않으므로 무시됩니다. 이 예제에서는 `a`, `on`, `it`이 이에 해당합니다. 목록에 있는 어떤 사전도 토큰을 인식하지 못하면 그 토큰도 무시됩니다. 이 예제에서는 문장 부호 `-`에서 그런 일이 일어났습니다. 실제로 그 토큰 타입(`Space symbols`)에 할당된 사전이 없기 때문이며, 이는 공백 토큰이 절대 인덱싱되지 않는다는 의미입니다. 파서, 사전, 인덱싱할 토큰 타입의 선택은 선택한 텍스트 검색 구성([12.7절](textsearch-configuration.md))에 따라 결정됩니다. 같은 데이터베이스에 서로 다른 구성을 여러 개 둘 수 있으며, 여러 언어에 대해 미리 정의된 구성을 사용할 수 있습니다. 이 예제에서는 영어에 대한 기본 구성 `english`를 사용했습니다.

함수 `setweight`를 사용하여 `tsvector`의 항목에 주어진 *가중치*로 레이블을 붙일 수 있습니다. 가중치는 문자 `A`, `B`, `C`, `D` 가운데 하나입니다. 이는 일반적으로 제목과 본문처럼 문서의 서로 다른 부분에서 온 항목을 표시하는 데 사용됩니다. 나중에 이 정보를 검색 결과의 순위를 매기는 데 사용할 수 있습니다.

`to_tsvector`(`NULL`)은 `NULL`을 반환하므로 필드가 null일 수 있을 때는 항상 `coalesce`를 사용하는 것이 좋습니다. 구조화된 문서에서 `tsvector`를 만드는 권장 방법은 다음과 같습니다.

```sql
UPDATE tt SET ti =
    setweight(to_tsvector(coalesce(title,'')), 'A')    ||
    setweight(to_tsvector(coalesce(keyword,'')), 'B')  ||
    setweight(to_tsvector(coalesce(abstract,'')), 'C') ||
    setweight(to_tsvector(coalesce(body,'')), 'D');
```

여기에서는 `setweight`를 사용하여 완성된 `tsvector`에서 각 어휘소의 출처에 레이블을 붙인 다음, `tsvector` 연결 연산자 `||`를 사용하여 레이블이 붙은 `tsvector` 값들을 병합했습니다. ([12.4.1절](textsearch-features.md#TEXTSEARCH-MANIPULATE-TSVECTOR)에 이 연산에 관한 자세한 내용이 있습니다.)

## 12.3.2. 쿼리 구문 분석 {#TEXTSEARCH-PARSING-QUERIES}

PostgreSQL은 쿼리를 `tsquery` 데이터 타입으로 변환하는 함수 `to_tsquery`, `plainto_tsquery`, `phraseto_tsquery`, `websearch_to_tsquery`를 제공합니다. `to_tsquery`는 `plainto_tsquery`나 `phraseto_tsquery`보다 더 많은 기능을 사용할 수 있게 하지만 입력에 덜 관대합니다. `websearch_to_tsquery`는 웹 검색 엔진에서 사용하는 것과 비슷한 대체 구문을 사용하는 `to_tsquery`의 단순화된 버전입니다.

```text
to_tsquery([ config regconfig, ] querytext text) returns tsquery
```

`to_tsquery`는 `querytext`에서 `tsquery` 값을 만듭니다. `querytext`는 `tsquery` 연산자 `&`(AND), `|`(OR), `!`(NOT), `<->`(FOLLOWED BY)로 구분된 단일 토큰들로 이루어져야 하며, 괄호를 사용하여 묶을 수 있습니다. 즉, `to_tsquery`의 입력은 [8.11.2절](datatype-textsearch.md#DATATYPE-TSQUERY)에서 설명하는 `tsquery` 입력의 일반 규칙을 이미 따르고 있어야 합니다. 차이점은 기본 `tsquery` 입력은 토큰을 그대로 받아들이는 반면, `to_tsquery`는 지정된 구성이나 기본 구성을 사용하여 각 토큰을 어휘소로 정규화하고, 구성에 따라 불용어인 토큰을 버린다는 것입니다. 예를 들면 다음과 같습니다.

```text
SELECT to_tsquery('english', 'The & Fat & Rats');
  to_tsquery
---------------
 'fat' & 'rat'
```

기본 `tsquery` 입력처럼 각 어휘소에 가중치를 붙여, 그 가중치를 가진 `tsvector` 어휘소와만 일치하도록 제한할 수 있습니다. 예를 들면 다음과 같습니다.

```text
SELECT to_tsquery('english', 'Fat | Rats:AB');
    to_tsquery
------------------
 'fat' | 'rat':AB
```

또한 어휘소에 `*`를 붙여 접두사 매칭을 지정할 수 있습니다.

```text
SELECT to_tsquery('supern:*A & star:A*B');
        to_tsquery
--------------------------
 'supern':*A & 'star':*AB
```

이런 어휘소는 `tsvector`에서 주어진 문자열로 시작하는 모든 단어와 일치합니다.

`to_tsquery`는 작은따옴표로 묶은 구문도 받아들일 수 있습니다. 이는 주로 구성에 그런 구문에서 작동할 수 있는 시소러스 사전이 포함되어 있을 때 유용합니다. 아래 예제에서 시소러스에는 규칙 `supernovae stars : sn`이 들어 있습니다.

```text
SELECT to_tsquery('''supernovae stars'' & !crab');
  to_tsquery
---------------
 'sn' & !'crab'
```

따옴표가 없으면 `to_tsquery`는 AND, OR, FOLLOWED BY 연산자로 구분되지 않은 토큰에 대해 구문 오류를 생성합니다.

```text
plainto_tsquery([ config regconfig, ] querytext text) returns tsquery
```

`plainto_tsquery`는 형식이 없는 텍스트 `querytext`를 `tsquery` 값으로 변환합니다. 텍스트는 `to_tsvector`와 거의 같은 방식으로 구문 분석되고 정규화된 다음, 살아남은 단어 사이에 `&`(AND) `tsquery` 연산자가 삽입됩니다.

예를 들면 다음과 같습니다.

```text
SELECT plainto_tsquery('english', 'The Fat Rats');
 plainto_tsquery
-----------------
 'fat' & 'rat'
```

`plainto_tsquery`는 입력에 있는 `tsquery` 연산자, 가중치 레이블, 접두사 매칭 레이블을 인식하지 않는다는 점에 유의하세요.

```text
SELECT plainto_tsquery('english', 'The Fat & Rats:C');
   plainto_tsquery
---------------------
 'fat' & 'rat' & 'c'
```

여기에서는 입력의 모든 문장 부호가 버려졌습니다.

```text
phraseto_tsquery([ config regconfig, ] querytext text) returns tsquery
```

`phraseto_tsquery`는 `plainto_tsquery`와 거의 비슷하게 동작하지만, 살아남은 단어 사이에 `&`(AND) 연산자 대신 `<->`(FOLLOWED BY) 연산자를 삽입합니다. 또한 불용어는 단순히 버려지지 않고 `<->` 연산자 대신 `<N>` 연산자를 삽입하여 반영됩니다. FOLLOWED BY 연산자는 모든 어휘소의 존재 여부뿐만 아니라 어휘소의 순서도 확인하므로, 이 함수는 정확한 어휘소 시퀀스를 검색할 때 유용합니다.

예를 들면 다음과 같습니다.

```text
SELECT phraseto_tsquery('english', 'The Fat Rats');
 phraseto_tsquery
------------------
 'fat' <-> 'rat'
```

`plainto_tsquery`처럼 `phraseto_tsquery` 함수는 입력에 있는 `tsquery` 연산자, 가중치 레이블, 접두사 매칭 레이블을 인식하지 않습니다.

```text
SELECT phraseto_tsquery('english', 'The Fat & Rats:C');
      phraseto_tsquery
-----------------------------
 'fat' <-> 'rat' <-> 'c'
```

```text
websearch_to_tsquery([ config regconfig, ] querytext text) returns tsquery
```

`websearch_to_tsquery`는 형식이 없는 단순한 텍스트가 유효한 쿼리가 되는 대체 구문을 사용하여 `querytext`에서 `tsquery` 값을 만듭니다. `plainto_tsquery`와 `phraseto_tsquery`와 달리 특정 연산자도 인식합니다. 또한 이 함수는 구문 오류를 절대 발생시키지 않으므로, 사용자가 제공한 가공되지 않은 입력을 검색에 사용할 수 있습니다. 다음 구문을 지원합니다.

-   `unquoted text`: 따옴표 안에 있지 않은 텍스트는 `plainto_tsquery`로 처리한 것처럼 `&` 연산자로 구분된 용어로 변환됩니다.

-   `"quoted text"`: 따옴표 안에 있는 텍스트는 `phraseto_tsquery`로 처리한 것처럼 `<->` 연산자로 구분된 용어로 변환됩니다.

-   `OR`: 단어 "or"는 `|` 연산자로 변환됩니다.

-   `-`: 대시는 `!` 연산자로 변환됩니다.

다른 문장 부호는 무시됩니다. 따라서 `plainto_tsquery`와 `phraseto_tsquery`처럼 `websearch_to_tsquery` 함수는 입력에 있는 `tsquery` 연산자, 가중치 레이블, 접두사 매칭 레이블을 인식하지 않습니다.

예를 들면 다음과 같습니다.

```text
SELECT websearch_to_tsquery('english', 'The fat rats');
 websearch_to_tsquery
----------------------
 'fat' & 'rat'
(1 row)

SELECT websearch_to_tsquery('english', '"supernovae stars" -crab');
       websearch_to_tsquery
----------------------------------
 'supernova' <-> 'star' & !'crab'
(1 row)

SELECT websearch_to_tsquery('english', '"sad cat" or "fat rat"');
       websearch_to_tsquery
-----------------------------------
 'sad' <-> 'cat' | 'fat' <-> 'rat'
(1 row)

SELECT websearch_to_tsquery('english', 'signal -"segmentation fault"');
         websearch_to_tsquery
---------------------------------------
 'signal' & !( 'segment' <-> 'fault' )
(1 row)

SELECT websearch_to_tsquery('english', '""" )( dummy \\ query <->');
 websearch_to_tsquery
----------------------
 'dummi' & 'queri'
(1 row)
```

## 12.3.3. 검색 결과 순위 매기기 {#TEXTSEARCH-RANKING}

순위 매기기는 일치하는 문서가 많을 때 가장 관련성이 높은 것을 먼저 보여 줄 수 있도록, 문서가 특정 쿼리와 얼마나 관련이 있는지 측정하려고 합니다. PostgreSQL은 어휘 정보, 근접도 정보, 구조 정보를 고려하는 두 가지 미리 정의된 순위 함수를 제공합니다. 즉, 이 함수들은 쿼리 용어가 문서에 얼마나 자주 나타나는지, 용어들이 문서에서 얼마나 가까이 있는지, 용어가 나타나는 문서 부분이 얼마나 중요한지를 고려합니다. 하지만 관련성의 개념은 모호하고 애플리케이션에 따라 크게 달라집니다. 애플리케이션에 따라 문서 수정 시간 같은 추가 정보가 순위를 매기는 데 필요할 수 있습니다. 내장 순위 함수는 예일 뿐입니다. 특정 요구에 맞게 자신만의 순위 함수를 작성하거나 그 결과를 추가 요소와 결합할 수 있습니다.

현재 사용할 수 있는 두 가지 순위 함수는 다음과 같습니다.

`ts_rank([ weights float4[], ] vector tsvector, query tsquery [, normalization integer ]) returns float4`
:   일치하는 어휘소의 빈도를 기준으로 벡터의 순위를 매깁니다.

`ts_rank_cd([ weights float4[], ] vector tsvector, query tsquery [, normalization integer ]) returns float4`
:   이 함수는 1999년 저널 "Information Processing and Management"에 실린 Clarke, Cormack, Tudhope의 "Relevance Ranking for One to Three Term Queries"에 설명된 대로, 주어진 문서 벡터와 쿼리에 대한 *커버 밀도* 순위를 계산합니다. 커버 밀도는 일치하는 어휘소들이 서로 얼마나 가까운지를 고려한다는 점을 제외하면 `ts_rank` 순위 매기기와 비슷합니다.

    이 함수는 계산을 수행하는 데 어휘소 위치 정보가 필요합니다. 따라서 `tsvector`에서 "제거된" 어휘소는 무시합니다. 입력에 제거되지 않은 어휘소가 없으면 결과는 0이 됩니다. (`strip` 함수와 `tsvector`의 위치 정보에 관한 자세한 내용은 [12.4.1절](textsearch-features.md#TEXTSEARCH-MANIPULATE-TSVECTOR)을 참고하세요.)

이 두 함수 모두에서 선택적 `weights` 인수를 사용하면 레이블이 붙은 방식에 따라 단어 인스턴스에 더 큰 가중치나 더 작은 가중치를 줄 수 있습니다. 가중치 배열은 각 단어 범주에 얼마나 큰 가중치를 줄지 다음 순서로 지정합니다.

```text
{D-weight, C-weight, B-weight, A-weight}
```

`weights`를 제공하지 않으면 다음 기본값을 사용합니다.

```text
{0.1, 0.2, 0.4, 1.0}
```

일반적으로 가중치는 제목이나 앞부분의 초록처럼 문서의 특별한 영역에서 온 단어를 표시하여, 문서 본문의 단어보다 더 중요하게 또는 덜 중요하게 취급할 수 있도록 하는 데 사용됩니다.

긴 문서일수록 쿼리 용어가 들어 있을 가능성이 크므로 문서 크기를 고려하는 것이 합리적입니다. 예를 들어 검색어가 다섯 번 나오는 100단어 문서는 다섯 번 나오는 1,000단어 문서보다 아마 관련성이 더 높을 것입니다. 두 순위 함수 모두 문서의 길이가 순위에 영향을 주어야 하는지와 그 방법을 지정하는 정수 `normalization` 옵션을 받습니다. 이 정수 옵션은 여러 동작을 제어하므로 비트 마스크입니다. `|`를 사용하여 하나 이상의 동작을 지정할 수 있습니다(예: `2|4`).

-   0(기본값)은 문서 길이를 무시합니다

-   1은 순위를 1 + 문서 길이의 로그로 나눕니다

-   2는 순위를 문서 길이로 나눕니다

-   4는 순위를 범위들 사이의 평균 조화 거리로 나눕니다(`ts_rank_cd`에서만 구현됨)

-   8은 순위를 문서에 있는 고유 단어의 수로 나눕니다

-   16은 순위를 1 + 문서에 있는 고유 단어 수의 로그로 나눕니다

-   32는 순위를 자기 자신 + 1로 나눕니다

플래그 비트를 둘 이상 지정하면 나열된 순서대로 변환을 적용합니다.

순위 함수는 전역 정보를 전혀 사용하지 않으므로, 때때로 원하는 것처럼 1%나 100%로 공정하게 정규화할 수 없다는 점에 유의하는 것이 중요합니다. 정규화 옵션 32(`rank/(rank+1)`)를 적용하여 모든 순위를 0에서 1 범위로 조정할 수 있지만, 물론 이는 겉모습만 바꾸는 것이며 검색 결과의 순서에는 영향을 주지 않습니다.

다음은 순위가 가장 높은 일치 항목 열 개만 선택하는 예입니다.

```text
SELECT title, ts_rank_cd(textsearch, query) AS rank
FROM apod, to_tsquery('neutrino|(dark & matter)') query
WHERE query @@ textsearch
ORDER BY rank DESC
LIMIT 10;
                     title                     |   rank
-----------------------------------------------+----------
 Neutrinos in the Sun                          |      3.1
 The Sudbury Neutrino Detector                 |      2.4
 A MACHO View of Galactic Dark Matter          |  2.01317
 Hot Gas and Dark Matter                       |  1.91171
 The Virgo Cluster: Hot Plasma and Dark Matter |  1.90953
 Rafting for Solar Neutrinos                   |      1.9
 NGC 4650A: Strange Galaxy and Dark Matter     |  1.85774
 Hot Gas and Dark Matter                       |   1.6123
 Ice Fishing for Cosmic Neutrinos              |      1.6
 Weak Lensing Distorts the Universe            | 0.818218
```

다음은 정규화된 순위를 사용하는 같은 예입니다.

```text
SELECT title, ts_rank_cd(textsearch, query, 32 /* rank/(rank+1) */ ) AS rank
FROM apod, to_tsquery('neutrino|(dark & matter)') query
WHERE  query @@ textsearch
ORDER BY rank DESC
LIMIT 10;
                     title                     |        rank
-----------------------------------------------+-------------------
 Neutrinos in the Sun                          | 0.756097569485493
 The Sudbury Neutrino Detector                 | 0.705882361190954
 A MACHO View of Galactic Dark Matter          | 0.668123210574724
 Hot Gas and Dark Matter                       |  0.65655958650282
 The Virgo Cluster: Hot Plasma and Dark Matter | 0.656301290640973
 Rafting for Solar Neutrinos                   | 0.655172410958162
 NGC 4650A: Strange Galaxy and Dark Matter     | 0.650072921219637
 Hot Gas and Dark Matter                       | 0.617195790024749
 Ice Fishing for Cosmic Neutrinos              | 0.615384618911517
 Weak Lensing Distorts the Universe            | 0.450010798361481
```

순위 매기기는 일치하는 각 문서의 `tsvector`를 참조해야 하고, 이는 I/O에 좌우되어 느릴 수 있으므로 비용이 많이 들 수 있습니다. 안타깝게도 실제 쿼리에서는 일치하는 항목이 많이 나오는 경우가 많으므로 이를 피하기는 거의 불가능합니다.

## 12.3.4. 결과 강조 표시 {#TEXTSEARCH-HEADLINE}

검색 결과를 제시하려면 각 문서의 일부와 그것이 쿼리와 어떻게 관련되는지 보여 주는 것이 이상적입니다. 보통 검색 엔진은 검색어를 표시한 문서 조각을 보여 줍니다. PostgreSQL은 이 기능을 구현하는 함수 `ts_headline`을 제공합니다.

```text
ts_headline([ config regconfig, ] document text, query tsquery [, options text ]) returns text
```

`ts_headline`은 쿼리와 함께 문서를 받아, 쿼리의 용어가 강조 표시된 문서 발췌문을 반환합니다. 구체적으로 이 함수는 쿼리를 사용하여 관련 텍스트 조각을 선택한 다음, 쿼리에 나타나는 모든 단어를 강조 표시합니다. 그 단어 위치가 쿼리의 제한과 일치하지 않더라도 마찬가지입니다. 문서를 구문 분석하는 데 사용할 구성은 `config`로 지정할 수 있습니다. `config`를 생략하면 `default_text_search_config` 구성을 사용합니다.

`options` 문자열을 지정하면 쉼표로 구분된 하나 이상의 `option=value` 쌍의 목록으로 이루어져야 합니다. 사용할 수 있는 옵션은 다음과 같습니다.

-   `MaxWords`, `MinWords`(정수): 이 숫자들은 출력할 가장 긴 헤드라인과 가장 짧은 헤드라인을 결정합니다. 기본값은 35와 15입니다.

-   `ShortWord`(정수): 길이가 이 값 이하인 단어는 쿼리 용어가 아닌 한 헤드라인의 시작과 끝에서 제거됩니다. 기본값 3은 일반적인 영어 관사를 제거합니다.

-   `HighlightAll`(불리언): `true`이면 앞의 세 매개변수를 무시하고 전체 문서를 헤드라인으로 사용합니다. 기본값은 `false`입니다.

-   `MaxFragments`(정수): 표시할 텍스트 조각의 최대 수입니다. 기본값 0은 조각을 기반으로 하지 않는 헤드라인 생성 방법을 선택합니다. 0보다 큰 값은 조각 기반 헤드라인 생성을 선택합니다(아래 참고).

-   `StartSel`, `StopSel`(문자열): 문서에 나타나는 쿼리 단어를 다른 발췌된 단어와 구별하기 위해 쿼리 단어의 앞뒤에 붙이는 문자열입니다. 기본값은 "`<b>`"와 "`</b>`"이며, HTML 출력에 적합할 수 있습니다(하지만 아래의 경고를 참고하세요).

-   `FragmentDelimiter`(문자열): 둘 이상의 조각을 표시할 때 조각들을 이 문자열로 구분합니다. 기본값은 " `...` "입니다.

!!! warning "경고: 크로스 사이트 스크립팅(XSS) 안전성"

    `ts_headline`의 출력은 웹 페이지에 직접 포함하기에 안전하다고 보장되지 않습니다. `HighlightAll`이 `false`(기본값)이면 일부 단순한 XML 태그가 문서에서 제거되지만, 모든 HTML 마크업이 제거된다고 보장되지는 않습니다. 따라서 신뢰할 수 없는 입력을 다룰 때 크로스 사이트 스크립팅(XSS) 공격 같은 공격에 대한 효과적인 방어를 제공하지 않습니다. 이런 공격을 방지하려면 입력 문서에서 모든 HTML 마크업을 제거하거나 출력에 HTML 새니타이저를 사용해야 합니다.

이 옵션 이름은 대소문자를 구분하지 않고 인식됩니다. 문자열 값에 공백이나 쉼표가 들어 있으면 큰따옴표로 묶어야 합니다.

조각을 기반으로 하지 않는 헤드라인 생성에서 `ts_headline`은 주어진 `query`와 일치하는 항목을 찾아 표시할 항목 하나를 선택하며, 허용된 헤드라인 길이 안에 쿼리 단어가 더 많은 일치 항목을 우선합니다. 조각 기반 헤드라인 생성에서 `ts_headline`은 쿼리와 일치하는 항목을 찾아 각 일치 항목을 `MaxWords`개 이하의 단어로 된 "조각"으로 나눕니다. 쿼리 단어가 더 많은 조각을 우선하고, 가능하면 주변 단어를 포함하도록 조각을 "늘립니다". 따라서 조각 기반 모드는 쿼리와 일치하는 항목이 문서의 큰 부분에 걸쳐 있거나 여러 일치 항목을 표시하는 것이 바람직할 때 더 유용합니다. 어느 모드에서든 쿼리와 일치하는 항목을 식별할 수 없으면 문서의 처음 `MinWords`개 단어로 된 단일 조각을 표시합니다.

예를 들면 다음과 같습니다.

```text
SELECT ts_headline('english',
  'The most common type of search
is to find all documents containing given query terms
and return them in order of their similarity to the
query.',
  to_tsquery('english', 'query & similarity'));
                        ts_headline
------------------------------------------------------------
 containing given <b>query</b> terms                       +
 and return them in order of their <b>similarity</b> to the+
 <b>query</b>.

SELECT ts_headline('english',
  'Search terms may occur
many times in a document,
requiring ranking of the search matches to decide which
occurrences to display in the result.',
  to_tsquery('english', 'search & term'),
  'MaxFragments=10, MaxWords=7, MinWords=3, StartSel=<<, StopSel=>>');
                        ts_headline
------------------------------------------------------------
 <<Search>> <<terms>> may occur                            +
 many times ... ranking of the <<search>> matches to decide
```

`ts_headline`은 `tsvector` 요약이 아니라 원래 문서를 사용하므로 느릴 수 있으며 주의하여 사용해야 합니다.
