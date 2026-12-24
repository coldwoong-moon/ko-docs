<!-- 원문: https://www.postgresql.org/docs/19/isn.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.20. isn: 국제 표준 번호(ISBN, EAN, UPC 등)를 위한 데이터 타입 {#ISN}

`isn` 모듈은 EAN13, UPC, ISBN(도서), ISMN(음악), ISSN(연속 간행물)과 같은 국제 제품 번호 표준에 대한 데이터 타입을 제공합니다. 숫자는 입력할 때 하드 코딩된 접두사 목록에 따라 유효성이 검사되며, 이 접두사 목록은 출력할 때 숫자에 하이픈을 넣는 데에도 사용됩니다. 때때로 새 접두사가 할당되므로 접두사 목록이 최신이 아닐 수 있습니다. 이 모듈의 이후 버전에서는 필요에 따라 사용자가 쉽게 업데이트할 수 있는 하나 이상의 테이블에서 접두사 목록을 얻을 수 있기를 바랍니다. 하지만 현재는 소스 코드를 수정하고 다시 컴파일해야만 목록을 업데이트할 수 있습니다. 또는 이 모듈의 이후 버전에서 접두사 유효성 검사와 하이픈 넣기 지원이 제거될 수도 있습니다.

이 모듈은 "신뢰할 수 있는" 것으로 간주됩니다. 즉 현재 데이터베이스에 대한 `CREATE` 권한이 있는 슈퍼유저가 아닌 사용자도 설치할 수 있습니다.

## F.20.1. 데이터 타입 {#ISN-DATA-TYPES}

[표 F.10](#ISN-DATATYPES)은 `isn` 모듈이 제공하는 데이터 타입을 보여 줍니다.

<a id="ISN-DATATYPES"></a>**표 F.10. `isn` 데이터 타입**

| 데이터 타입 | 설명 |
| --- | --- |
| `EAN13` | 유럽 상품 번호(European Article Number)이며, 항상 EAN13 표시 형식으로 표시됩니다 |
| `ISBN13` | 새 EAN13 표시 형식으로 표시되는 국제 표준 도서 번호(International Standard Book Number) |
| `ISMN13` | 새 EAN13 표시 형식으로 표시되는 국제 표준 악보 번호(International Standard Music Number) |
| `ISSN13` | 새 EAN13 표시 형식으로 표시되는 국제 표준 연속 간행물 번호(International Standard Serial Number) |
| `ISBN` | 이전의 짧은 표시 형식으로 표시되는 국제 표준 도서 번호 |
| `ISMN` | 이전의 짧은 표시 형식으로 표시되는 국제 표준 악보 번호 |
| `ISSN` | 이전의 짧은 표시 형식으로 표시되는 국제 표준 연속 간행물 번호 |
| `UPC` | 범용 상품 코드(Universal Product Code) |

몇 가지 참고 사항은 다음과 같습니다.

1.  ISBN13, ISMN13, ISSN13 번호는 모두 EAN13 번호입니다.

2.  EAN13 번호가 항상 ISBN13, ISMN13, ISSN13인 것은 아닙니다(일부는 그렇습니다).

3.  일부 ISBN13 번호는 ISBN으로 표시할 수 있습니다.

4.  일부 ISMN13 번호는 ISMN으로 표시할 수 있습니다.

5.  일부 ISSN13 번호는 ISSN으로 표시할 수 있습니다.

6.  UPC 번호는 EAN13 번호의 부분 집합입니다(기본적으로 첫 번째 `0` 숫자가 없는 EAN13입니다).

7.  모든 UPC, ISBN, ISMN, ISSN 번호는 EAN13 번호로 표현할 수 있습니다.

내부적으로 이 모든 타입은 같은 표현(64비트 정수)을 사용하며, 모두 서로 바꿔 쓸 수 있습니다. 표시 형식을 제어하고, 특정한 한 가지 유형의 번호를 나타내야 하는 입력의 유효성을 더 엄격하게 검사할 수 있도록 여러 타입이 제공됩니다.

`ISBN`, `ISMN`, `ISSN` 타입은 가능할 때마다 번호의 짧은 버전(ISxN 10)을 표시하고, 짧은 버전에 들어가지 않는 번호는 ISxN 13 형식으로 보여 줍니다. `EAN13`, `ISBN13`, `ISMN13`, `ISSN13` 타입은 항상 ISxN의 긴 버전(EAN13)을 표시합니다.

## F.20.2. 캐스트 {#ISN-CASTS}

`isn` 모듈은 다음과 같은 형 변환 쌍을 제공합니다.

-   ISBN13 &lt;=> EAN13

-   ISMN13 &lt;=> EAN13

-   ISSN13 &lt;=> EAN13

-   ISBN &lt;=> EAN13

-   ISMN &lt;=> EAN13

-   ISSN &lt;=> EAN13

-   UPC &lt;=> EAN13

-   ISBN &lt;=> ISBN13

-   ISMN &lt;=> ISMN13

-   ISSN &lt;=> ISSN13

`EAN13`에서 다른 타입으로 형 변환할 때는 값이 다른 타입의 도메인 안에 있는지 런타임에 검사하며, 그렇지 않으면 오류가 발생합니다. 나머지 형 변환은 항상 성공하는 단순한 레이블 변경입니다.

## F.20.3. 함수와 연산자 {#ISN-FUNCS-OPS}

`isn` 모듈은 이 모든 데이터 타입에 대해 표준 비교 연산자와 B-tree 및 해시 인덱싱 지원을 제공합니다. 또한 [표 F.11](#ISN-FUNCTIONS)에 나와 있는 여러 특수 함수가 있습니다. 이 표에서 `isn`은 모듈의 데이터 타입 가운데 아무것이나 의미합니다.

<a id="ISN-FUNCTIONS"></a>**표 F.11. `isn` 함수**

| 함수<br>설명 |
| --- |
| `make_valid ( isn )` → `isn`<br>값의 유효하지 않은 체크 숫자 플래그를 지웁니다. |
| `is_valid ( isn )` → `boolean`<br>유효하지 않은 체크 숫자 플래그가 있는지 검사합니다. |
| `isn_weak ( boolean )` → `boolean`<br>약한 입력 모드를 설정하고 새 설정을 반환합니다. 이 함수는 하위 호환성을 위해 유지됩니다. 약한 모드를 설정하는 권장 방법은 `isn.weak` 구성 매개변수를 통하는 것입니다. |
| `isn_weak ()` → `boolean`<br>약한 모드의 현재 상태를 반환합니다. 이 함수는 하위 호환성을 위해 유지됩니다. 약한 모드를 확인하는 권장 방법은 `isn.weak` 구성 매개변수를 통하는 것입니다. |

## F.20.4. 구성 매개변수 {#ISN-CONFIGURATION-PARAMETERS}

<a id="ISN-CONFIGURATION-PARAMETERS-WEAK"></a>`isn.weak` (`boolean`)
:   `isn.weak`는 약한 입력 모드를 활성화하여, 체크 숫자가 잘못되었더라도 ISN 입력 값을 받아들일 수 있게 합니다. 기본값은 유효하지 않은 체크 숫자를 거부하는 `false`입니다.

약한 모드를 왜 사용하고 싶을까요? ISBN 번호를 엄청나게 많이 모아 두었는데, 그 수가 너무 많아 이상한 이유로 일부의 체크 숫자가 잘못되어 있을 수 있습니다(인쇄된 목록에서 번호를 스캔하면서 OCR이 번호를 잘못 읽었을 수도 있고, 번호를 수동으로 입력했을 수도 있습니다... 누가 알겠습니까). 어쨌든 요점은, 이 혼란을 정리하고 싶지만 그래도 모든 번호를 데이터베이스에 보관하고, 외부 도구를 사용하여 데이터베이스에서 유효하지 않은 번호를 찾아 정보를 더 쉽게 확인하고 검증하고 싶을 수 있다는 것입니다. 예를 들어 테이블에서 유효하지 않은 번호를 모두 선택하고 싶을 것입니다.

약한 모드를 사용하여 테이블에 유효하지 않은 번호를 삽입하면, 번호는 수정된 체크 숫자로 삽입되지만 끝에 느낌표(`!`)가 붙어 표시됩니다. 예를 들면 `0-11-000322-5!`입니다. 이 유효하지 않음 표시는 `is_valid` 함수로 검사하고 `make_valid` 함수로 지울 수 있습니다.

약한 모드가 아니더라도 번호 끝에 `!` 문자를 덧붙여, 유효하지 않은 것으로 표시된 번호를 강제로 삽입할 수도 있습니다.

또 다른 특별한 기능은 입력할 때 체크 숫자 자리에 `?`를 쓸 수 있으며, 그러면 올바른 체크 숫자가 자동으로 삽입된다는 것입니다.

## F.20.5. 예제 {#ISN-EXAMPLES}

```sql
--Using the types directly:
SELECT isbn('978-0-393-04002-9');
SELECT isbn13('0901690546');
SELECT issn('1436-4522');

--Casting types:
-- note that you can only cast from ean13 to another type when the
-- number would be valid in the realm of the target type;
-- thus, the following will NOT work: SELECT isbn(ean13('0220356483481'));
-- but these will:
SELECT upc(ean13('0220356483481'));
SELECT ean13(upc('220356483481'));

--Create a table with a single column to hold ISBN numbers:
CREATE TABLE test (id isbn);
INSERT INTO test VALUES('9780393040029');

--Automatically calculate check digits (observe the '?'):
INSERT INTO test VALUES('220500896?');
INSERT INTO test VALUES('978055215372?');

SELECT issn('3251231?');
SELECT ismn('979047213542?');

--Using the weak mode:
SET isn.weak TO true;
INSERT INTO test VALUES('978-0-11-000533-4');
INSERT INTO test VALUES('9780141219307');
INSERT INTO test VALUES('2-205-00876-X');
SET isn.weak TO false;

SELECT id FROM test WHERE NOT is_valid(id);
UPDATE test SET id = make_valid(id) WHERE id = '2-205-00876-X!';

SELECT * FROM test;

SELECT isbn13(id) FROM test;
```

## F.20.6. 참고 문헌 {#ISN-BIBLIOGRAPHY}

이 모듈을 구현하기 위한 정보는 다음을 포함한 여러 사이트에서 수집했습니다.

-   [https://www.isbn-international.org/](https://www.isbn-international.org/)

-   [https://www.issn.org/](https://www.issn.org/)

-   [https://www.ismn-international.org/](https://www.ismn-international.org/)

-   [https://www.wikipedia.org/](https://www.wikipedia.org/)

하이픈을 넣는 데 사용하는 접두사는 다음에서도 수집했습니다.

-   [https://www.gs1.org/standards/id-keys](https://www.gs1.org/standards/id-keys)

-   [https://en.wikipedia.org/wiki/List_of_ISBN_registration_groups](https://en.wikipedia.org/wiki/List_of_ISBN_registration_groups)

-   [https://www.isbn-international.org/content/isbn-users-manual/29](https://www.isbn-international.org/content/isbn-users-manual/29)

-   [https://en.wikipedia.org/wiki/International_Standard_Music_Number](https://en.wikipedia.org/wiki/International_Standard_Music_Number)

-   [https://www.ismn-international.org/ranges/tools](https://www.ismn-international.org/ranges/tools)

알고리즘을 만들 때 주의를 기울였으며, 공식 ISBN, ISMN, ISSN 사용자 매뉴얼에서 제안하는 알고리즘과 대조하여 꼼꼼하게 검증했습니다.

## F.20.7. 저자 {#ISN-AUTHOR}

Germán Méndez Bravo (Kronuz), 2004–2006

이 모듈은 Garrett A. Wollman의 `isbn_issn` 코드에서 영감을 받았습니다.
