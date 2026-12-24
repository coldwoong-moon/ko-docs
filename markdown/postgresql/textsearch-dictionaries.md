<!-- 원문: https://www.postgresql.org/docs/19/textsearch-dictionaries.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 12.6. 사전 {#TEXTSEARCH-DICTIONARIES}

사전은 검색에서 고려하지 않아야 하는 단어(*불용어*)를 제거하고, 같은 단어의 서로 다른 파생 형태가 일치하도록 단어를 *정규화*하는 데 사용됩니다. 성공적으로 정규화된 단어를 *어휘소*라고 합니다. 정규화와 불용어 제거는 검색 품질을 향상시킬 뿐만 아니라 문서의 `tsvector` 표현 크기를 줄여 성능을 향상시킵니다. 정규화가 항상 언어학적 의미를 가지는 것은 아니며 보통 애플리케이션의 의미에 따라 달라집니다.

정규화의 몇 가지 예는 다음과 같습니다.

-   언어: Ispell 사전은 입력 단어를 정규화된 형태로 줄이려고 하며, 어간 추출기 사전은 단어 어미를 제거합니다

-   URL 위치를 표준화하여 동등한 URL이 일치하도록 할 수 있습니다.

    -   http://www.pgsql.ru/db/mw/index.html

    -   http://www.pgsql.ru/db/mw/

    -   http://www.pgsql.ru/db/../db/mw/index.html

-   색상 이름을 16진수 값으로 바꿀 수 있습니다(예: `red, green, blue, magenta -> FF0000, 00FF00, 0000FF, FF00FF`)

-   숫자를 인덱싱하는 경우 일부 소수 자릿수를 제거하여 가능한 숫자의 범위를 줄일 수 있습니다. 예를 들어 소수점 뒤에 두 자리만 유지하면 *3.14*159265359, *3.14*15926, *3.14*는 정규화 후에 같아집니다.

사전은 토큰을 입력으로 받아 다음을 반환하는 프로그램입니다.

-   입력 토큰이 사전에 알려져 있으면 어휘소의 배열(하나의 토큰이 둘 이상의 어휘소를 생성할 수 있다는 점에 주목하세요)

-   원래 토큰을 이후의 사전에 전달할 새 토큰으로 바꾸기 위해, `TSL_FILTER` 플래그가 설정된 단일 어휘소(이렇게 하는 사전을 *필터링 사전*이라고 합니다)

-   사전이 토큰을 알지만 불용어이면 빈 배열

-   사전이 입력 토큰을 인식하지 못하면 `NULL`

PostgreSQL은 많은 언어에 대해 미리 정의된 사전을 제공합니다. 사용자 정의 매개변수로 새 사전을 만드는 데 사용할 수 있는 미리 정의된 템플릿도 여러 가지 있습니다. 미리 정의된 각 사전 템플릿은 아래에 설명되어 있습니다. 적합한 기존 템플릿이 없으면 새 템플릿을 만들 수 있습니다. 예는 PostgreSQL 배포판의 `contrib/` 영역을 참고하세요.

텍스트 검색 구성은 파서를 파서의 출력 토큰을 처리하는 사전 집합과 함께 묶습니다. 파서가 반환할 수 있는 각 토큰 타입에 대해 구성은 별도의 사전 목록을 지정합니다. 파서가 그 타입의 토큰을 찾으면, 어떤 사전이 알려진 단어로 인식할 때까지 목록의 각 사전을 차례로 참조합니다. 토큰이 불용어로 식별되거나 어떤 사전도 토큰을 인식하지 못하면, 토큰은 버려지고 인덱싱되거나 검색되지 않습니다. 보통 `NULL`이 아닌 출력을 반환하는 첫 번째 사전이 결과를 결정하며 나머지 사전은 참조하지 않습니다. 하지만 필터링 사전은 주어진 단어를 수정된 단어로 바꿀 수 있으며, 그 단어는 이후의 사전에 전달됩니다.

사전 목록을 구성하는 일반적인 규칙은 가장 좁고 구체적인 사전을 먼저 배치하고, 그다음에 더 일반적인 사전을 배치하며, 모든 것을 인식하는 Snowball 어간 추출기나 `simple` 같은 매우 일반적인 사전으로 끝내는 것입니다. 예를 들어 천문학 전용 검색(`astro_en` 구성)의 경우 토큰 타입 `asciiword`(ASCII 단어)를 천문학 용어의 동의어 사전, 일반 영어 사전, Snowball 영어 어간 추출기에 묶을 수 있습니다.

```sql
ALTER TEXT SEARCH CONFIGURATION astro_en
    ADD MAPPING FOR asciiword WITH astrosyn, english_ispell, english_stem;
```

필터링 사전은 쓸모가 없는 끝부분을 제외하고 목록의 어디에나 배치할 수 있습니다. 필터링 사전은 단어를 부분적으로 정규화하여 이후 사전의 작업을 단순화하는 데 유용합니다. 예를 들어 [unaccent](unaccent.md) 모듈이 하는 것처럼 필터링 사전을 사용하여 악센트가 있는 문자에서 악센트를 제거할 수 있습니다.

## 12.6.1. 불용어 {#TEXTSEARCH-STOPWORDS}

불용어는 매우 흔하고 거의 모든 문서에 나타나며 변별력이 없는 단어입니다. 따라서 전문 검색의 맥락에서는 무시할 수 있습니다. 예를 들어 모든 영어 텍스트에는 `a`와 `the` 같은 단어가 들어 있으므로 이를 인덱스에 저장하는 것은 쓸모가 없습니다. 하지만 불용어는 `tsvector`의 위치에 영향을 주며, 이는 다시 순위 매기기에 영향을 줍니다.

```text
SELECT to_tsvector('english', 'in the list of stop words');
        to_tsvector
----------------------------
 'list':3 'stop':5 'word':6
```

누락된 위치 1,2,4는 불용어 때문입니다. 불용어가 있는 문서와 없는 문서에 대해 계산한 순위는 상당히 다릅니다.

```text
SELECT ts_rank_cd (to_tsvector('english', 'in the list of stop words'), to_tsquery('list & stop'));
 ts_rank_cd
------------
       0.05

SELECT ts_rank_cd (to_tsvector('english', 'list stop words'), to_tsquery('list & stop'));
 ts_rank_cd
------------
        0.1
```

불용어를 어떻게 취급하는지는 특정 사전에 달려 있습니다. 예를 들어 `ispell` 사전은 먼저 단어를 정규화한 다음 불용어 목록을 살펴보는 반면, `Snowball` 어간 추출기는 먼저 불용어 목록을 확인합니다. 동작이 다른 이유는 노이즈를 줄이려는 시도입니다.

## 12.6.2. simple 사전 {#TEXTSEARCH-SIMPLE-DICTIONARY}

`simple` 사전 템플릿은 입력 토큰을 소문자로 변환하고 불용어 파일과 대조하여 확인하는 방식으로 작동합니다. 파일에서 찾으면 빈 배열을 반환하여 토큰이 버려지게 합니다. 찾지 못하면 단어의 소문자 형태를 정규화된 어휘소로 반환합니다. 또는 불용어가 아닌 단어를 인식되지 않은 것으로 보고하도록 사전을 구성하여, 목록의 다음 사전으로 전달되게 할 수 있습니다.

다음은 `simple` 템플릿을 사용한 사전 정의의 예입니다.

```sql
CREATE TEXT SEARCH DICTIONARY public.simple_dict (
    TEMPLATE = pg_catalog.simple,
    STOPWORDS = english
);
```

여기에서 `english`는 불용어 파일의 기본 이름입니다. 파일의 전체 이름은 `$SHAREDIR/tsearch_data/english.stop`이 되며, `$SHAREDIR`은 PostgreSQL 설치의 공유 데이터 디렉터리를 의미하고 `/usr/local/share/postgresql`인 경우가 많습니다(확실하지 않으면 `pg_config --sharedir`을 사용하여 알아내세요). 파일 형식은 단순히 한 줄에 하나씩 적은 단어 목록입니다. 빈 줄과 뒤쪽 공백은 무시되고 대문자는 소문자로 변환되지만, 파일 내용에 다른 처리는 하지 않습니다.

이제 사전을 테스트할 수 있습니다.

```text
SELECT ts_lexize('public.simple_dict', 'YeS');
 ts_lexize
-----------
 {yes}

SELECT ts_lexize('public.simple_dict', 'The');
 ts_lexize
-----------
 {}
```

불용어 파일에서 찾지 못하면 소문자로 변환한 단어 대신 `NULL`을 반환하도록 선택할 수도 있습니다. 이 동작은 사전의 `Accept` 매개변수를 `false`로 설정하여 선택합니다. 예제를 계속하면 다음과 같습니다.

```text
ALTER TEXT SEARCH DICTIONARY public.simple_dict ( Accept = false );

SELECT ts_lexize('public.simple_dict', 'YeS');
 ts_lexize
-----------


SELECT ts_lexize('public.simple_dict', 'The');
 ts_lexize
-----------
 {}
```

기본 설정인 `Accept` = `true`에서는 `simple` 사전이 이후의 사전에 토큰을 절대 전달하지 않으므로, 사전 목록의 끝에 배치하는 것만 유용합니다. 반대로 `Accept` = `false`는 뒤따르는 사전이 하나 이상 있을 때만 유용합니다.

!!! caution "Caution"

    대부분의 사전 유형은 불용어 파일 같은 구성 파일에 의존합니다. 이 파일들은 *반드시* UTF-8 인코딩으로 저장해야 합니다. 실제 데이터베이스 인코딩이 다르면 파일을 서버로 읽어 들일 때 그 인코딩으로 변환됩니다.

!!! caution "Caution"

    보통 데이터베이스 세션은 사전 구성 파일을 세션 안에서 처음 사용할 때 한 번만 읽습니다. 구성 파일을 수정하고 기존 세션이 새 내용을 반영하도록 강제하려면 그 사전에 `ALTER TEXT SEARCH DICTIONARY` 명령을 실행하세요. 매개변수 값을 실제로 변경하지 않는 "더미" 갱신이어도 됩니다.

## 12.6.3. 동의어 사전 {#TEXTSEARCH-SYNONYM-DICTIONARY}

이 사전 템플릿은 단어를 동의어로 바꾸는 사전을 만드는 데 사용됩니다. 구문은 지원하지 않습니다(구문에는 시소러스 템플릿([12.6.4절](#TEXTSEARCH-THESAURUS))을 사용하세요). 동의어 사전은 언어적 문제를 극복하는 데 사용할 수 있습니다. 예를 들어 영어 어간 추출기 사전이 단어 "Paris"를 "pari"로 줄이지 못하게 할 수 있습니다. 동의어 사전에 `Paris paris` 줄을 넣고 `english_stem` 사전 앞에 배치하는 것으로 충분합니다. 예를 들면 다음과 같습니다.

```text
SELECT * FROM ts_debug('english', 'Paris');
   alias   |   description   | token |  dictionaries  |  dictionary  | lexemes
-----------+-----------------+-------+----------------+--------------+---------
 asciiword | Word, all ASCII | Paris | {english_stem} | english_stem | {pari}

CREATE TEXT SEARCH DICTIONARY my_synonym (
    TEMPLATE = synonym,
    SYNONYMS = my_synonyms
);

ALTER TEXT SEARCH CONFIGURATION english
    ALTER MAPPING FOR asciiword
    WITH my_synonym, english_stem;

SELECT * FROM ts_debug('english', 'Paris');
   alias   |   description   | token |       dictionaries        | dictionary | lexemes
-----------+-----------------+-------+---------------------------+------------+---------
 asciiword | Word, all ASCII | Paris | {my_synonym,english_stem} | my_synonym | {paris}
```

`synonym` 템플릿에 필요한 유일한 매개변수는 `SYNONYMS`이며, 구성 파일의 기본 이름입니다(위 예제에서는 `my_synonyms`). 파일의 전체 이름은 `$SHAREDIR/tsearch_data/my_synonyms.syn`이 됩니다(`$SHAREDIR`은 PostgreSQL 설치의 공유 데이터 디렉터리를 의미합니다). 파일 형식은 대체할 단어마다 한 줄이며, 단어 뒤에 공백으로 구분하여 동의어를 적습니다. 빈 줄과 뒤쪽 공백은 무시됩니다.

`synonym` 템플릿에는 기본값이 `false`인 선택적 매개변수 `CaseSensitive`도 있습니다. `CaseSensitive`가 `false`이면 동의어 파일의 단어와 입력 토큰을 소문자로 변환합니다. `true`이면 단어와 토큰을 소문자로 변환하지 않고 그대로 비교합니다.

구성 파일에서 동의어 끝에 별표(`*`)를 붙일 수 있습니다. 이는 동의어가 접두사임을 나타냅니다. 항목이 `to_tsvector()`에서 사용될 때는 별표가 무시되지만, `to_tsquery()`에서 사용될 때는 결과가 접두사 매칭 표시가 있는 쿼리 항목이 됩니다([12.3.2절](textsearch-controls.md#TEXTSEARCH-PARSING-QUERIES) 참고). 예를 들어 `$SHAREDIR/tsearch_data/synonym_sample.syn`에 다음 항목이 있다고 가정해 보겠습니다.

```text
postgres        pgsql
postgresql      pgsql
postgre pgsql
gogle   googl
indices index*
```

그러면 다음과 같은 결과를 얻습니다.

```text
mydb=# CREATE TEXT SEARCH DICTIONARY syn (template=synonym, synonyms='synonym_sample');
mydb=# SELECT ts_lexize('syn', 'indices');
 ts_lexize
-----------
 {index}
(1 row)

mydb=# CREATE TEXT SEARCH CONFIGURATION tst (copy=simple);
mydb=# ALTER TEXT SEARCH CONFIGURATION tst ALTER MAPPING FOR asciiword WITH syn;
mydb=# SELECT to_tsvector('tst', 'indices');
 to_tsvector
-------------
 'index':1
(1 row)

mydb=# SELECT to_tsquery('tst', 'indices');
 to_tsquery
------------
 'index':*
(1 row)

mydb=# SELECT 'indexes are very useful'::tsvector;
            tsvector
---------------------------------
 'are' 'indexes' 'useful' 'very'
(1 row)

mydb=# SELECT 'indexes are very useful'::tsvector @@ to_tsquery('tst', 'indices');
 ?column?
----------
 t
(1 row)
```

## 12.6.4. 시소러스 사전 {#TEXTSEARCH-THESAURUS}

시소러스 사전(때때로 TZ로 줄여 씀)은 단어와 구문의 관계, 즉 상위어(BT), 하위어(NT), 우선어, 비우선어, 관련어 등에 관한 정보가 포함된 단어 모음입니다.

기본적으로 시소러스 사전은 모든 비우선어를 하나의 우선어로 바꾸고, 선택적으로 원래 용어도 인덱싱을 위해 보존합니다. PostgreSQL의 현재 시소러스 사전 구현은 *구문* 지원이 추가된 동의어 사전의 확장입니다. 시소러스 사전에는 다음 형식의 구성 파일이 필요합니다.

```bash
# this is a comment
sample word(s) : indexed word(s)
more sample word(s) : more indexed word(s)
...
```

여기에서 콜론(`:`) 기호는 구문과 대체 사이의 구분자 역할을 합니다.

시소러스 사전은 구문 일치를 확인하기 전에 *하위 사전*(사전의 구성에 지정됨)을 사용하여 입력 텍스트를 정규화합니다. 하위 사전은 하나만 선택할 수 있습니다. 하위 사전이 단어를 인식하지 못하면 오류가 보고됩니다. 이 경우 그 단어의 사용을 제거하거나 하위 사전에 그 단어를 가르쳐야 합니다. 인덱싱된 단어의 시작에 별표(`*`)를 붙여 하위 사전을 적용하지 않도록 할 수 있지만, 모든 샘플 단어는 *반드시* 하위 사전에 알려져 있어야 합니다.

입력과 일치하는 구문이 여러 개이면 시소러스 사전은 가장 긴 일치를 선택하며, 길이가 같으면 마지막 정의를 사용합니다.

하위 사전이 인식하는 특정 불용어는 지정할 수 없습니다. 대신 `?`를 사용하여 어떤 불용어든 나타날 수 있는 위치를 표시하세요. 예를 들어 하위 사전에 따라 `a`와 `the`가 불용어라고 가정하면 다음은

```text
? one ? two : swsw
```

`a one the two`와 `the one a two`에 일치합니다. 둘 다 `swsw`로 바뀝니다.

시소러스 사전은 구문을 인식하는 기능이 있으므로 상태를 기억하고 파서와 상호 작용해야 합니다. 시소러스 사전은 이 할당을 사용하여 다음 단어를 처리해야 하는지 아니면 누적을 중단해야 하는지 확인합니다. 시소러스 사전은 신중하게 구성해야 합니다. 예를 들어 시소러스 사전이 `asciiword` 토큰만 처리하도록 할당되어 있으면, 토큰 타입 `uint`가 시소러스 사전에 할당되어 있지 않으므로 `one 7` 같은 시소러스 사전 정의는 작동하지 않습니다.

!!! caution "Caution"

    시소러스는 인덱싱 중에 사용되므로 시소러스 사전의 매개변수를 변경하면 *반드시* 다시 인덱싱해야 합니다. 대부분의 다른 사전 유형에서는 불용어를 추가하거나 제거하는 것 같은 작은 변경으로 다시 인덱싱할 필요가 없습니다.

### 12.6.4.1. 시소러스 구성 {#TEXTSEARCH-THESAURUS-CONFIG}

새 시소러스 사전을 정의하려면 `thesaurus` 템플릿을 사용하세요. 예를 들면 다음과 같습니다.

```sql
CREATE TEXT SEARCH DICTIONARY thesaurus_simple (
    TEMPLATE = thesaurus,
    DictFile = mythesaurus,
    Dictionary = pg_catalog.english_stem
);
```

여기에서 각 항목은 다음과 같습니다.

-   `thesaurus_simple`은 새 사전의 이름입니다

-   `mythesaurus`는 시소러스 구성 파일의 기본 이름입니다. (전체 이름은 `$SHAREDIR/tsearch_data/mythesaurus.ths`가 되며, `$SHAREDIR`은 설치의 공유 데이터 디렉터리를 의미합니다.)

-   `pg_catalog.english_stem`은 시소러스 정규화에 사용할 하위 사전(여기에서는 Snowball 영어 어간 추출기)입니다. 하위 사전에는 자체 구성(예: 불용어)이 있으며 여기에는 나와 있지 않다는 점에 주목하세요.

이제 구성에서 시소러스 사전 `thesaurus_simple`을 원하는 토큰 타입에 묶을 수 있습니다. 예를 들면 다음과 같습니다.

```sql
ALTER TEXT SEARCH CONFIGURATION russian
    ALTER MAPPING FOR asciiword, asciihword, hword_asciipart
    WITH thesaurus_simple;
```

### 12.6.4.2. 시소러스 예제 {#TEXTSEARCH-THESAURUS-EXAMPLES}

몇 가지 천문학 단어 조합이 들어 있는 간단한 천문학 시소러스 `thesaurus_astro`를 생각해 보세요.

```text
supernovae stars : sn
crab nebulae : crab
```

아래에서는 사전을 만들고 일부 토큰 타입을 천문학 시소러스와 영어 어간 추출기에 묶습니다.

```sql
CREATE TEXT SEARCH DICTIONARY thesaurus_astro (
    TEMPLATE = thesaurus,
    DictFile = thesaurus_astro,
    Dictionary = english_stem
);

ALTER TEXT SEARCH CONFIGURATION russian
    ALTER MAPPING FOR asciiword, asciihword, hword_asciipart
    WITH thesaurus_astro, english_stem;
```

이제 어떻게 작동하는지 볼 수 있습니다. `ts_lexize`는 입력을 단일 토큰으로 취급하므로 시소러스를 테스트하는 데 별로 유용하지 않습니다. 대신 입력 문자열을 여러 토큰으로 나누는 `plainto_tsquery`와 `to_tsvector`를 사용할 수 있습니다.

```text
SELECT plainto_tsquery('supernova star');
 plainto_tsquery
-----------------
 'sn'

SELECT to_tsvector('supernova star');
 to_tsvector
-------------
 'sn':1
```

원칙적으로 인수를 따옴표로 묶으면 `to_tsquery`를 사용할 수 있습니다.

```text
SELECT to_tsquery('''supernova star''');
 to_tsquery
------------
 'sn'
```

시소러스 정의에서 `english_stem` 어간 추출기를 지정했으므로 `supernova star`가 `thesaurus_astro`의 `supernovae stars`와 일치한다는 점에 주목하세요. 어간 추출기가 `e`와 `s`를 제거했습니다.

대체뿐만 아니라 원래 구문도 인덱싱하려면 정의의 오른쪽 부분에 포함하기만 하면 됩니다.

```text
supernovae stars : sn supernovae stars

SELECT plainto_tsquery('supernova star');
       plainto_tsquery
-----------------------------
 'sn' & 'supernova' & 'star'
```

## 12.6.5. Ispell 사전 {#TEXTSEARCH-ISPELL-DICTIONARY}

Ispell 사전 템플릿은 단어의 여러 언어적 형태를 같은 어휘소로 정규화할 수 있는 *형태론 사전*을 지원합니다. 예를 들어 영어 Ispell 사전은 검색어 `bank`의 모든 어형 변화, 예를 들면 `banking`, `banked`, `banks`, `banks'`, `bank's`와 일치할 수 있습니다.

표준 PostgreSQL 배포판에는 Ispell 구성 파일이 포함되어 있지 않습니다. 많은 언어의 사전을 [Ispell](https://www.cs.hmc.edu/~geoff/ispell.html)에서 구할 수 있습니다. 또한 더 현대적인 일부 사전 파일 형식인 [MySpell](https://en.wikipedia.org/wiki/MySpell)(OO &lt; 2.0.1)과 [Hunspell](https://hunspell.github.io/)(OO >= 2.0.2)도 지원됩니다. 방대한 사전 목록을 [OpenOffice Wiki](https://wiki.openoffice.org/wiki/Dictionaries)에서 볼 수 있습니다.

Ispell 사전을 만들려면 다음 단계를 수행하세요.

-   사전 구성 파일을 다운로드합니다. OpenOffice 확장 파일의 확장자는 `.oxt`입니다. `.aff`와 `.dic` 파일을 추출하고 확장자를 `.affix`와 `.dict`로 변경해야 합니다. 일부 사전 파일의 경우 다음과 같은 명령으로 문자를 UTF-8 인코딩으로 변환해야 합니다(예: 노르웨이어 사전).

    ```text
    iconv -f ISO_8859-1 -t UTF-8 -o nn_no.affix nn_NO.aff
    iconv -f ISO_8859-1 -t UTF-8 -o nn_no.dict nn_NO.dic
    ```

-   파일을 `$SHAREDIR/tsearch_data` 디렉터리에 복사합니다

-   다음 명령으로 파일을 PostgreSQL에 로드합니다.

    ```sql
    CREATE TEXT SEARCH DICTIONARY english_hunspell (
        TEMPLATE = ispell,
        DictFile = en_us,
        AffFile = en_us,
        Stopwords = english);
    ```

여기에서 `DictFile`, `AffFile`, `StopWords`는 사전, 접사, 불용어 파일의 기본 이름을 지정합니다. 불용어 파일의 형식은 위에서 `simple` 사전 유형에 대해 설명한 것과 같습니다. 다른 파일의 형식은 여기에 명시하지 않으며 위에 언급한 웹 사이트에서 확인할 수 있습니다.

Ispell 사전은 보통 제한된 단어 집합을 인식하므로, 그 뒤에 더 넓은 다른 사전(예: 모든 것을 인식하는 Snowball 사전)이 와야 합니다.

Ispell의 `.affix` 파일은 다음과 같은 구조입니다.

```text
prefixes
flag *A:
    .           >   RE      # As in enter > reenter
suffixes
flag T:
    E           >   ST      # As in late > latest
    [^AEIOU]Y   >   -Y,IEST # As in dirty > dirtiest
    [AEIOU]Y    >   EST     # As in gray > grayest
    [^EY]       >   EST     # As in small > smallest
```

그리고 `.dict` 파일은 다음과 같은 구조입니다.

```text
lapse/ADGRS
lard/DGRS
large/PRTY
lark/MRS
```

`.dict` 파일의 형식은 다음과 같습니다.

```text
basic_form/affix_class_name
```

`.affix` 파일에서 모든 접사 플래그는 다음 형식으로 기술됩니다.

```text
condition > [-stripping_letters,] adding_affix
```

여기에서 condition은 정규 표현식의 형식과 비슷한 형식입니다. 그룹 `[...]`와 `[^...]`를 사용할 수 있습니다. 예를 들어 `[AEIOU]Y`는 단어의 마지막 문자가 `"y"`이고 끝에서 두 번째 문자가 `"a"`, `"e"`, `"i"`, `"o"`, `"u"` 가운데 하나라는 의미입니다. `[^EY]`는 마지막 문자가 `"e"`도 `"y"`도 아니라는 의미입니다.

Ispell 사전은 유용한 기능인 복합어 분리를 지원합니다. 접사 파일은 `compoundwords controlled` 문을 사용하여, 복합어 형성에 참여할 수 있는 사전 단어를 표시하는 특수 플래그를 지정해야 한다는 점에 주목하세요.

```text
compoundwords  controlled z
```

노르웨이어에 대한 몇 가지 예는 다음과 같습니다.

```sql
SELECT ts_lexize('norwegian_ispell', 'overbuljongterningpakkmesterassistent');
   {over,buljong,terning,pakk,mester,assistent}
SELECT ts_lexize('norwegian_ispell', 'sjokoladefabrikk');
   {sjokoladefabrikk,sjokolade,fabrikk}
```

MySpell 형식은 Hunspell의 부분 집합입니다. Hunspell의 `.affix` 파일은 다음과 같은 구조입니다.

```text
PFX A Y 1
PFX A   0     re         .
SFX T N 4
SFX T   0     st         e
SFX T   y     iest       [^aeiou]y
SFX T   0     est        [aeiou]y
SFX T   0     est        [^ey]
```

접사 클래스의 첫 번째 줄은 헤더입니다. 접사 규칙의 필드는 헤더 뒤에 나열됩니다.

-   매개변수 이름(PFX 또는 SFX)

-   플래그(접사 클래스의 이름)

-   단어의 시작(접두사) 또는 끝(접미사)에서 제거할 문자

-   추가할 접사

-   정규 표현식의 형식과 비슷한 형식의 조건.

`.dict` 파일은 Ispell의 `.dict` 파일과 비슷한 모습입니다.

```text
larder/M
lardy/RT
large/RSPMYT
largehearted
```

!!! note "Note"

    MySpell은 복합어를 지원하지 않습니다. Hunspell은 복합어를 정교하게 지원합니다. 현재 PostgreSQL은 Hunspell의 기본적인 복합어 연산만 구현합니다.

## 12.6.6. Snowball 사전 {#TEXTSEARCH-SNOWBALL-DICTIONARY}

Snowball 사전 템플릿은 영어에 대한 유명한 Porter 어간 추출 알고리즘의 발명자인 Martin Porter의 프로젝트를 기반으로 합니다. Snowball은 이제 많은 언어의 어간 추출 알고리즘을 제공합니다(자세한 정보는 [Snowball 사이트](https://snowballstem.org/)를 참고하세요). 각 알고리즘은 해당 언어 안에서 단어의 일반적인 변형 형태를 기본형, 즉 어간 철자로 줄이는 방법을 이해합니다. Snowball 사전에는 사용할 어간 추출기를 식별하는 `language` 매개변수가 필요하며, 선택적으로 제거할 단어 목록을 제공하는 `stopword` 파일 이름을 지정할 수 있습니다. (PostgreSQL의 표준 불용어 목록도 Snowball 프로젝트에서 제공합니다.)

`language` 매개변수에 사용할 수 있는 값은 `arabic`, `armenian`, `basque`, `catalan`, `danish`, `dutch`, `dutch_porter`, `english`, `esperanto`, `estonian`, `finnish`, `french`, `german`, `greek`, `hindi`, `hungarian`, `indonesian`, `irish`, `italian`, `lithuanian`, `nepali`, `norwegian`, `polish`, `porter`, `portuguese`, `romanian`, `russian`, `serbian`, `spanish`, `swedish`, `tamil`, `turkish`, `yiddish`입니다. `porter` 알고리즘은 영어에 대한 오래된 어간 추출기이고, `dutch_porter` 알고리즘은 네덜란드어에 대한 오래된 어간 추출기입니다(19 이전의 PostgreSQL 릴리스에서는 `dutch`라고 불렸습니다). 나머지는 각 언어에 대해 현재 권장되는 어간 추출기입니다. `porter`와 `dutch_porter`를 제외한 이 모든 알고리즘에는 내장 사전이 제공되며, 대부분 불용어 목록이 첨부되어 있습니다. 예를 들어 다음과 동등한 내장 정의가 있습니다.

```sql
CREATE TEXT SEARCH DICTIONARY english_stem (
    TEMPLATE = snowball,
    Language = english,
    StopWords = english
);
```

불용어 파일 형식은 이미 설명한 것과 같습니다.

Snowball 사전은 단어를 단순화할 수 있는지에 관계없이 모든 것을 인식하므로 사전 목록의 끝에 배치해야 합니다. 토큰이 이 사전을 지나 다음 사전으로 전달되는 일이 절대 없으므로 다른 사전 앞에 두는 것은 쓸모가 없습니다.
