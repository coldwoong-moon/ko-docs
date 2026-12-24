<!-- 원문: https://www.postgresql.org/docs/19/functions-textsearch.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.13. 텍스트 검색 함수와 연산자 {#FUNCTIONS-TEXTSEARCH}

[표 9.42](#TEXTSEARCH-OPERATORS-TABLE), [표 9.43](#TEXTSEARCH-FUNCTIONS-TABLE), [표 9.44](#TEXTSEARCH-FUNCTIONS-DEBUG-TABLE)에 전문 검색을 위해 제공되는 함수와 연산자가 요약되어 있습니다. PostgreSQL 텍스트 검색 기능에 대한 자세한 설명은 [12장](textsearch.md)을 참고하세요.

<a id="TEXTSEARCH-OPERATORS-TABLE"></a>**표 9.42. 텍스트 검색 연산자**

| 연산자<br>설명<br>예 |
| --- |
| `tsvector @@ tsquery` → `boolean`<br>`tsquery @@ tsvector` → `boolean`<br>`tsvector`가 `tsquery`와 일치하는가? (인수는 어느 순서로든 줄 수 있습니다.)<br>`to_tsvector('fat cats ate rats') @@ to_tsquery('cat & rat')` → `t` |
| `text @@ tsquery` → `boolean`<br>텍스트 문자열이 `to_tsvector()`를 암시적으로 호출한 뒤 `tsquery`와 일치하는가?<br>`'fat cats ate rats' @@ to_tsquery('cat & rat')` → `t` |
| `tsvector || tsvector` → `tsvector`<br>두 `tsvector`를 연결합니다. 두 입력에 모두 어휘소 위치가 있으면 두 번째 입력의 위치가 그에 맞게 조정됩니다.<br>`'a:1 b:2'::tsvector || 'c:1 d:2 b:3'::tsvector` → `'a':1 'b':2,5 'c':3 'd':4` |
| `tsquery && tsquery` → `tsquery`<br>두 `tsquery`를 AND로 결합하여, 두 입력 쿼리 모두와 일치하는 문서와 일치하는 쿼리를 생성합니다.<br>`'fat | rat'::tsquery && 'cat'::tsquery` → `( 'fat' | 'rat' ) & 'cat'` |
| `tsquery || tsquery` → `tsquery`<br>두 `tsquery`를 OR로 결합하여, 어느 한 입력 쿼리와 일치하는 문서와 일치하는 쿼리를 생성합니다.<br>`'fat | rat'::tsquery || 'cat'::tsquery` → `'fat' | 'rat' | 'cat'` |
| `!! tsquery` → `tsquery`<br>`tsquery`를 부정하여, 입력 쿼리와 일치하지 않는 문서와 일치하는 쿼리를 생성합니다.<br>`!! 'cat'::tsquery` → `!'cat'` |
| `tsquery <-> tsquery` → `tsquery`<br>두 입력 쿼리가 연속된 어휘소에서 일치하면 일치하는 구문 쿼리를 생성합니다.<br>`to_tsquery('fat') <-> to_tsquery('rat')` → `'fat' <-> 'rat'` |
| `tsquery @> tsquery` → `boolean`<br>첫 번째 `tsquery`가 두 번째를 포함하는가? (결합 연산자는 무시하고, 한 쿼리에 나타나는 모든 어휘소가 다른 쿼리에 나타나는지만 고려합니다.)<br>`'cat'::tsquery @> 'cat & rat'::tsquery` → `f` |
| `tsquery <@ tsquery` → `boolean`<br>첫 번째 `tsquery`가 두 번째에 포함되는가? (결합 연산자는 무시하고, 한 쿼리에 나타나는 모든 어휘소가 다른 쿼리에 나타나는지만 고려합니다.)<br>`'cat'::tsquery <@ 'cat & rat'::tsquery` → `t`<br>`'cat'::tsquery <@ '!cat & rat'::tsquery` → `t` |

이러한 특수 연산자 외에도 `tsvector`와 `tsquery` 타입에 [표 9.1](functions-comparison.md#FUNCTIONS-COMPARISON-OP-TABLE)에 나온 일반적인 비교 연산자를 사용할 수 있습니다. 텍스트 검색에는 별로 유용하지 않지만, 예를 들어 이 타입의 열에 고유 인덱스를 만들 수 있게 합니다.

<a id="TEXTSEARCH-FUNCTIONS-TABLE"></a>**표 9.43. 텍스트 검색 함수**

| 함수<br>설명<br>예 |
| --- |
| `array_to_tsvector ( text[] )` → `tsvector`<br>텍스트 문자열 배열을 `tsvector`로 변환합니다. 주어진 문자열은 추가 처리 없이 그대로 어휘소로 사용됩니다. 배열 요소는 빈 문자열이나 `NULL`이 아니어야 합니다.<br>`array_to_tsvector('{fat,cat,rat}'::text[])` → `'cat' 'fat' 'rat'` |
| `get_current_ts_config ( )` → `regconfig`<br>([default_text_search_config](runtime-config-client.md#GUC-DEFAULT-TEXT-SEARCH-CONFIG)로 설정된) 현재 기본 텍스트 검색 구성의 OID를 반환합니다.<br>`get_current_ts_config()` → `english` |
| `length ( tsvector )` → `integer`<br>`tsvector`의 어휘소 개수를 반환합니다.<br>`length('fat:2,4 cat:3 rat:5A'::tsvector)` → `3` |
| `numnode ( tsquery )` → `integer`<br>`tsquery`의 어휘소와 연산자의 개수를 합하여 반환합니다.<br>`numnode('(fat & rat) | cat'::tsquery)` → `5` |
| `plainto_tsquery ( [ config regconfig, ] query text )` → `tsquery`<br>텍스트를 `tsquery`로 변환하며, 지정한 구성이나 기본 구성에 따라 단어를 정규화합니다. 문자열의 모든 구두점은 무시됩니다(쿼리 연산자를 결정하지 않습니다). 결과 쿼리는 텍스트에서 불용어가 아닌 모든 단어가 들어 있는 문서와 일치합니다.<br>`plainto_tsquery('english', 'The Fat Rats')` → `'fat' & 'rat'` |
| `phraseto_tsquery ( [ config regconfig, ] query text )` → `tsquery`<br>텍스트를 `tsquery`로 변환하며, 지정한 구성이나 기본 구성에 따라 단어를 정규화합니다. 문자열의 모든 구두점은 무시됩니다(쿼리 연산자를 결정하지 않습니다). 결과 쿼리는 텍스트에서 불용어가 아닌 모든 단어가 들어 있는 구문과 일치합니다.<br>`phraseto_tsquery('english', 'The Fat Rats')` → `'fat' <-> 'rat'`<br>`phraseto_tsquery('english', 'The Cat and Rats')` → `'cat' <2> 'rat'` |
| `websearch_to_tsquery ( [ config regconfig, ] query text )` → `tsquery`<br>텍스트를 `tsquery`로 변환하며, 지정한 구성이나 기본 구성에 따라 단어를 정규화합니다. 따옴표로 묶은 단어 시퀀스는 구문 검사로 변환됩니다. 단어 "or"는 OR 연산자를 생성하는 것으로 이해되고, 대시는 NOT 연산자를 생성합니다. 다른 구두점은 무시됩니다. 이는 일반적인 일부 웹 검색 도구의 동작과 비슷합니다.<br>`websearch_to_tsquery('english', '"fat rat" or cat dog')` → `'fat' <-> 'rat' | 'cat' & 'dog'` |
| `querytree ( tsquery )` → `text`<br>`tsquery`에서 인덱스를 사용할 수 있는 부분의 표현을 생성합니다. 결과가 비어 있거나 `T`뿐이면 인덱스를 사용할 수 없는 쿼리임을 나타냅니다.<br>`querytree('foo & ! bar'::tsquery)` → `'foo'` |
| `setweight ( vector tsvector, weight "char" )` → `tsvector`<br>지정한 `weight`를 `vector`의 각 요소에 할당합니다.<br>`setweight('fat:2,4 cat:3 rat:5B'::tsvector, 'A')` → `'cat':3A 'fat':2A,4A 'rat':5A` |
| `setweight ( vector tsvector, weight "char", lexemes text[] )` → `tsvector`<br>지정한 `weight`를 `lexemes`에 나열된 `vector`의 요소에 할당합니다. `lexemes`의 문자열은 추가 처리 없이 그대로 어휘소로 받아들입니다. `vector`의 어떤 어휘소와도 일치하지 않는 문자열은 무시됩니다.<br>`setweight('fat:2,4 cat:3 rat:5,6B'::tsvector, 'A', '{cat,rat}')` → `'cat':3A 'fat':2,4 'rat':5A,6A` |
| `strip ( tsvector )` → `tsvector`<br>`tsvector`에서 위치와 가중치를 제거합니다.<br>`strip('fat:2,4 cat:3 rat:5A'::tsvector)` → `'cat' 'fat' 'rat'` |
| `to_tsquery ( [ config regconfig, ] query text )` → `tsquery`<br>텍스트를 `tsquery`로 변환하며, 지정한 구성이나 기본 구성에 따라 단어를 정규화합니다. 단어는 유효한 `tsquery` 연산자로 결합되어 있어야 합니다.<br>`to_tsquery('english', 'The & Fat & Rats')` → `'fat' & 'rat'` |
| `to_tsvector ( [ config regconfig, ] document text )` → `tsvector`<br>텍스트를 `tsvector`로 변환하며, 지정한 구성이나 기본 구성에 따라 단어를 정규화합니다. 결과에 위치 정보가 포함됩니다.<br>`to_tsvector('english', 'The Fat Rats')` → `'fat':2 'rat':3` |
| `to_tsvector ( [ config regconfig, ] document json )` → `tsvector`<br>`to_tsvector ( [ config regconfig, ] document jsonb )` → `tsvector`<br>JSON 문서의 각 문자열 값을 `tsvector`로 변환하며, 지정한 구성이나 기본 구성에 따라 단어를 정규화합니다. 그런 다음 결과를 문서 순서로 연결하여 출력을 생성합니다. 위치 정보는 각 문자열 값 쌍 사이에 불용어가 하나 있는 것처럼 생성됩니다. (입력이 `jsonb`이면 JSON 객체 필드의 "문서 순서"는 구현에 따라 다르다는 점에 주의하세요. 예제에서 차이를 확인하세요.)<br>`to_tsvector('english', '{"aa": "The Fat Rats", "b": "dog"}'::json)` → `'dog':5 'fat':2 'rat':3`<br>`to_tsvector('english', '{"aa": "The Fat Rats", "b": "dog"}'::jsonb)` → `'dog':1 'fat':4 'rat':5` |
| `json_to_tsvector ( [ config regconfig, ] document json, filter jsonb )` → `tsvector`<br>`jsonb_to_tsvector ( [ config regconfig, ] document jsonb, filter jsonb )` → `tsvector`<br>JSON 문서에서 `filter`가 요청하는 각 항목을 선택하고 각각을 `tsvector`로 변환하며, 지정한 구성이나 기본 구성에 따라 단어를 정규화합니다. 그런 다음 결과를 문서 순서로 연결하여 출력을 생성합니다. 위치 정보는 선택한 각 항목 쌍 사이에 불용어가 하나 있는 것처럼 생성됩니다. (입력이 `jsonb`이면 JSON 객체 필드의 "문서 순서"는 구현에 따라 다르다는 점에 주의하세요.) `filter`는 다음 키워드가 0개 이상 들어 있는 `jsonb` 배열이어야 합니다. `"string"`(모든 문자열 값을 포함), `"numeric"`(모든 숫자 값을 포함), `"boolean"`(모든 불리언 값을 포함), `"key"`(모든 키를 포함), `"all"`(위의 모든 것을 포함)입니다. 특수한 경우로 `filter`는 이 키워드 가운데 하나인 단순한 JSON 값일 수도 있습니다.<br>`json_to_tsvector('english', '{"a": "The Fat Rats", "b": 123}'::json, '["string", "numeric"]')` → `'123':5 'fat':2 'rat':3`<br>`json_to_tsvector('english', '{"cat": "The Fat Rats", "dog": 123}'::json, '"all"')` → `'123':9 'cat':1 'dog':7 'fat':4 'rat':5` |
| `ts_delete ( vector tsvector, lexeme text )` → `tsvector`<br>`vector`에서 주어진 `lexeme`이 나타나는 모든 곳을 제거합니다. `lexeme` 문자열은 추가 처리 없이 그대로 어휘소로 취급됩니다.<br>`ts_delete('fat:2,4 cat:3 rat:5A'::tsvector, 'fat')` → `'cat':3 'rat':5A` |
| `ts_delete ( vector tsvector, lexemes text[] )` → `tsvector`<br>`vector`에서 `lexemes`의 어휘소가 나타나는 모든 곳을 제거합니다. `lexemes`의 문자열은 추가 처리 없이 그대로 어휘소로 받아들입니다. `vector`의 어떤 어휘소와도 일치하지 않는 문자열은 무시됩니다.<br>`ts_delete('fat:2,4 cat:3 rat:5A'::tsvector, ARRAY['fat','rat'])` → `'cat':3` |
| `ts_filter ( vector tsvector, weights "char"[] )` → `tsvector`<br>`vector`에서 주어진 `weights`를 가진 요소만 선택합니다.<br>`ts_filter('fat:2,4 cat:3b,7c rat:5A'::tsvector, '{a,b}')` → `'cat':3B 'rat':5A` |
| `ts_headline ( [ config regconfig, ] document text, query tsquery [, options text ] )` → `text`<br>`document`에서 `query`와 일치하는 부분을 축약된 형식으로 표시합니다. 문서는 `tsvector`가 아니라 원시 텍스트여야 합니다. 문서의 단어는 쿼리와 매칭하기 전에 지정한 구성이나 기본 구성에 따라 정규화됩니다. 이 함수의 사용법은 [12.3.4절](textsearch-controls.md#TEXTSEARCH-HEADLINE)에서 다루며, 사용 가능한 `options`도 그곳에서 설명합니다.<br>`ts_headline('The fat cat ate the rat.', 'cat')` → `The fat <b>cat</b> ate the rat.` |
| `ts_headline ( [ config regconfig, ] document json, query tsquery [, options text ] )` → `text`<br>`ts_headline ( [ config regconfig, ] document jsonb, query tsquery [, options text ] )` → `text`<br>JSON `document` 안의 문자열 값에 나타나는, `query`와 일치하는 부분을 축약된 형식으로 표시합니다. 자세한 내용은 [12.3.4절](textsearch-controls.md#TEXTSEARCH-HEADLINE)을 참고하세요.<br>`ts_headline('{"cat":"raining cats and dogs"}'::jsonb, 'cat')` → `{"cat": "raining <b>cats</b> and dogs"}` |
| `ts_rank ( [ weights real[], ] vector tsvector, query tsquery [, normalization integer ] )` → `real`<br>`vector`가 `query`와 얼마나 잘 일치하는지 나타내는 점수를 계산합니다. 자세한 내용은 [12.3.3절](textsearch-controls.md#TEXTSEARCH-RANKING)을 참고하세요.<br>`ts_rank(to_tsvector('raining cats and dogs'), 'cat')` → `0.06079271` |
| `ts_rank_cd ( [ weights real[], ] vector tsvector, query tsquery [, normalization integer ] )` → `real`<br>커버 밀도 알고리즘을 사용하여 `vector`가 `query`와 얼마나 잘 일치하는지 나타내는 점수를 계산합니다. 자세한 내용은 [12.3.3절](textsearch-controls.md#TEXTSEARCH-RANKING)을 참고하세요.<br>`ts_rank_cd(to_tsvector('raining cats and dogs'), 'cat')` → `0.1` |
| `ts_rewrite ( query tsquery, target tsquery, substitute tsquery )` → `tsquery`<br>`query` 안에서 `target`이 나타나는 곳을 `substitute`로 바꿉니다. 자세한 내용은 [12.4.2.1절](textsearch-features.md#TEXTSEARCH-QUERY-REWRITING)을 참고하세요.<br>`ts_rewrite('a & b'::tsquery, 'a'::tsquery, 'foo|bar'::tsquery)` → `'b' & ( 'foo' | 'bar' )` |
| `ts_rewrite ( query tsquery, select text )` → `tsquery`<br>`SELECT` 명령을 실행하여 얻은 대상과 대체 항목에 따라 `query`의 일부를 바꿉니다. 자세한 내용은 [12.4.2.1절](textsearch-features.md#TEXTSEARCH-QUERY-REWRITING)을 참고하세요.<br>`SELECT ts_rewrite('a & b'::tsquery, 'SELECT t,s FROM aliases')` → `'b' & ( 'foo' | 'bar' )` |
| `tsquery_phrase ( query1 tsquery, query2 tsquery )` → `tsquery`<br>연속된 어휘소에서 `query1`과 `query2`의 일치를 검색하는 구문 쿼리를 생성합니다(`<->` 연산자와 같음).<br>`tsquery_phrase(to_tsquery('fat'), to_tsquery('cat'))` → `'fat' <-> 'cat'` |
| `tsquery_phrase ( query1 tsquery, query2 tsquery, distance integer )` → `tsquery`<br>정확히 `distance`개의 어휘소만큼 떨어져 나타나는 `query1`과 `query2`의 일치를 검색하는 구문 쿼리를 생성합니다.<br>`tsquery_phrase(to_tsquery('fat'), to_tsquery('cat'), 10)` → `'fat' <10> 'cat'` |
| `tsvector_to_array ( tsvector )` → `text[]`<br>`tsvector`를 어휘소 배열로 변환합니다.<br>`tsvector_to_array('fat:2,4 cat:3 rat:5A'::tsvector)` → `{cat,fat,rat}` |
| `unnest ( tsvector )` → `setof record ( lexeme text, positions smallint[], weights text )`<br>`tsvector`를 어휘소마다 하나씩인 행의 집합으로 펼칩니다.<br>`SELECT * FROM unnest('cat:3 fat:2,4 rat:5A'::tsvector)` →<br>` lexeme | positions | weights`<br>`--------+-----------+---------`<br>` cat    | {3}       | {D}`<br>` fat    | {2,4}     | {D,D}`<br>` rat    | {5}       | {A}` |

!!! note "Note"

    선택적인 `regconfig` 인수를 받는 모든 텍스트 검색 함수는 그 인수를 생략하면 [default_text_search_config](runtime-config-client.md#GUC-DEFAULT-TEXT-SEARCH-CONFIG)가 지정하는 구성을 사용합니다.

[표 9.44](#TEXTSEARCH-FUNCTIONS-DEBUG-TABLE)의 함수는 일상적인 텍스트 검색 작업에 보통 사용하지 않으므로 별도로 나열합니다. 주로 새 텍스트 검색 구성을 개발하고 디버깅하는 데 유용합니다.

<a id="TEXTSEARCH-FUNCTIONS-DEBUG-TABLE"></a>**표 9.44. 텍스트 검색 디버깅 함수**

| 함수<br>설명<br>예 |
| --- |
| `ts_debug ( [ config regconfig, ] document text )` → `setof record ( alias text, description text, token text, dictionaries regdictionary[], dictionary regdictionary, lexemes text[] )`<br>지정한 텍스트 검색 구성이나 기본 구성에 따라 `document`에서 토큰을 추출하고 정규화하며, 각 토큰이 어떻게 처리되었는지에 관한 정보를 반환합니다. 자세한 내용은 [12.8.1절](textsearch-debugging.md#TEXTSEARCH-CONFIGURATION-TESTING)을 참고하세요.<br>`ts_debug('english', 'The Brightest supernovaes')` → `(asciiword,"Word, all ASCII",The,{english_stem},english_stem,{}) ...` |
| `ts_lexize ( dict regdictionary, token text )` → `text[]`<br>입력 토큰이 사전에 알려진 것이면 대체 어휘소의 배열을, 토큰이 사전에 알려져 있지만 불용어이면 빈 배열을, 알려진 단어가 아니면 NULL을 반환합니다. 자세한 내용은 [12.8.3절](textsearch-debugging.md#TEXTSEARCH-DICTIONARY-TESTING)을 참고하세요.<br>`ts_lexize('english_stem', 'stars')` → `{star}` |
| `ts_parse ( parser_name text, txt text )` → `setof record ( tokid integer, token text )`<br>이름을 지정한 파서를 사용하여 문서 `txt`에서 토큰을 추출합니다. 자세한 내용은 [12.8.2절](textsearch-debugging.md#TEXTSEARCH-PARSER-TESTING)을 참고하세요.<br>`ts_parse('default', 'foo - bar')` → `(1,foo) ...` |
| `ts_parse ( parser_oid oid, txt text )` → `setof record ( tokid integer, token text )`<br>OID로 지정한 파서를 사용하여 문서 `txt`에서 토큰을 추출합니다. 자세한 내용은 [12.8.2절](textsearch-debugging.md#TEXTSEARCH-PARSER-TESTING)을 참고하세요.<br>`ts_parse(3722, 'foo - bar')` → `(1,foo) ...` |
| `ts_token_type ( parser_name text )` → `setof record ( tokid integer, alias text, description text )`<br>이름을 지정한 파서가 인식할 수 있는 각 토큰 유형을 설명하는 테이블을 반환합니다. 자세한 내용은 [12.8.2절](textsearch-debugging.md#TEXTSEARCH-PARSER-TESTING)을 참고하세요.<br>`ts_token_type('default')` → `(1,asciiword,"Word, all ASCII") ...` |
| `ts_token_type ( parser_oid oid )` → `setof record ( tokid integer, alias text, description text )`<br>OID로 지정한 파서가 인식할 수 있는 각 토큰 유형을 설명하는 테이블을 반환합니다. 자세한 내용은 [12.8.2절](textsearch-debugging.md#TEXTSEARCH-PARSER-TESTING)을 참고하세요.<br>`ts_token_type(3722)` → `(1,asciiword,"Word, all ASCII") ...` |
| `ts_stat ( query text [, weights text ] )` → `setof record ( word text, ndoc integer, nentry integer )`<br>단일 `tsvector` 열을 반환해야 하는 `query`를 실행하고, 데이터에 들어 있는 서로 다른 각 어휘소에 관한 통계를 반환합니다. 자세한 내용은 [12.4.4절](textsearch-features.md#TEXTSEARCH-STATISTICS)을 참고하세요.<br>`ts_stat('SELECT vector FROM apod')` → `(foo,10,15) ...` |
