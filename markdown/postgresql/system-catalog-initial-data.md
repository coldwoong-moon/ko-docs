<!-- 원문: https://www.postgresql.org/docs/19/system-catalog-initial-data.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 68.2. 시스템 카탈로그 초기 데이터 {#SYSTEM-CATALOG-INITIAL-DATA}

수동으로 만든 초기 데이터가 있는 각 카탈로그에는(초기 데이터가 없는 카탈로그도 있습니다) 편집 가능한 형식으로 초기 데이터를 담은 해당 `.dat` 파일이 있습니다.

## 68.2.1. 데이터 파일 형식 {#SYSTEM-CATALOG-INITIAL-DATA-FORMAT}

각 `.dat` 파일에는 단순히 eval하여 메모리 내 데이터 구조를 생성하는 Perl 데이터 구조 리터럴이 들어 있으며, 이 구조는 카탈로그 행마다 하나씩인 해시 참조의 배열로 구성됩니다. `pg_database.dat`에서 발췌하여 조금 수정한 다음 내용은 주요 특징을 보여 줍니다.

```text
[

# A comment could appear here.
{ oid => '1', oid_symbol => 'Template1DbOid',
  descr => 'database\'s default template',
  datname => 'template1', encoding => 'ENCODING',
  datlocprovider => 'LOCALE_PROVIDER', datistemplate => 't',
  datallowconn => 't', dathasloginevt => 'f', datconnlimit => '-1', datfrozenxid => '0',
  datminmxid => '1', dattablespace => 'pg_default', datcollate => 'LC_COLLATE',
  datctype => 'LC_CTYPE', datlocale => 'DATLOCALE', datacl => '_null_' },

]
```

주목할 점은 다음과 같습니다.

-   전체 파일 레이아웃은 여는 대괄호, 각각 카탈로그 행을 나타내는 하나 이상의 중괄호 집합, 닫는 대괄호 순입니다. 각 닫는 중괄호 뒤에 쉼표를 쓰세요.

-   각 카탈로그 행 안에는 쉼표로 구분한 `key => value` 쌍을 씁니다. 허용되는 `key`는 카탈로그의 열 이름과 메타데이터 키 `oid`, `oid_symbol`, `array_type_oid`, `descr`입니다. (`oid`와 `oid_symbol`의 사용은 아래 [68.2.2절](#SYSTEM-CATALOG-OID-ASSIGNMENT)에서 설명하고, `array_type_oid`는 [68.2.4절](#SYSTEM-CATALOG-AUTO-ARRAY-TYPES)에서 설명합니다. `descr`은 객체의 설명 문자열을 제공하며, 이 문자열은 적절히 `pg_description`이나 `pg_shdescription`에 삽입됩니다.) 메타데이터 키는 선택 사항이지만, 카탈로그의 `.h` 파일이 열의 기본값을 지정한 경우를 제외하고 카탈로그에 정의된 열은 모두 제공해야 합니다. (위 예제에서는 `pg_database.h`가 `datdba` 필드에 적절한 기본값을 제공하므로 이 필드를 생략했습니다.)

-   모든 값은 작은따옴표로 묶어야 합니다. 값 안에 사용하는 작은따옴표는 백슬래시로 이스케이프하세요. 데이터를 의미하는 백슬래시는 두 번 쓸 수 있지만 그럴 필요는 없습니다. 이는 단순 인용 리터럴에 대한 Perl의 규칙을 따릅니다. 데이터로 나타나는 백슬래시는 이스케이프 문자열 상수와 같은 규칙([4.1.2.2절](sql-syntax-lexical.md#SQL-SYNTAX-STRINGS-ESCAPE) 참고)에 따라 부트스트랩 스캐너가 이스케이프로 취급한다는 점에 유의하세요. 예를 들어 `\t`는 탭 문자로 변환됩니다. 실제로 최종 값에 백슬래시를 넣으려면 네 개를 써야 합니다. Perl이 두 개를 제거하여 부트스트랩 스캐너가 볼 `\\`를 남깁니다.

-   널 값은 `_null_`로 나타냅니다. (바로 그 문자열인 값을 만들 방법은 없다는 점에 유의하세요.)

-   주석은 앞에 `#`을 붙이며, 별도의 줄에 있어야 합니다.

-   다른 카탈로그 항목의 OID인 필드 값은 실제 숫자 OID가 아니라 심벌 이름으로 나타내야 합니다. (위 예제에서 `dattablespace`에 그러한 참조가 들어 있습니다.) 이는 아래 [68.2.3절](#SYSTEM-CATALOG-OID-REFERENCES)에서 설명합니다.

-   `pg_node_tree` 타입인 `pg_proc.proargdefaults` 필드의 값에는 특별한 경우가 있습니다. 이 타입의 실제 내용은 손으로 항목을 작성하기에는 너무 복잡하지만, `proargdefaults`에 필요한 것은 일반적으로 Const 노드의 목록뿐입니다. 따라서 부트스트랩 백엔드는 그 필드에 주어진 값을 텍스트 배열 문법에 따라 해석한 다음, 배열 요소 값을 해당 입력 매개변수의 데이터 타입에 대한 데이터 타입 입력 루틴에 전달하고, 마지막으로 그 데이텀들로 Const 노드를 만듭니다.

-   해시는 순서가 없는 데이터 구조이므로 필드 순서와 줄 배치는 의미상 중요하지 않습니다. 하지만 일관된 모양을 유지하기 위해, 형식 지정 스크립트 `reformat_dat_file.pl`이 적용하는 몇 가지 규칙을 정해 두었습니다.

    -   각 중괄호 쌍 안에서 메타데이터 필드 `oid`, `oid_symbol`, `array_type_oid`, `descr`이 (있는 경우) 이 순서로 먼저 나오고, 그다음에 카탈로그 자체의 필드가 정의된 순서로 나타납니다.

    -   가능하면 줄 길이를 80자로 제한하기 위해 필요에 따라 필드 사이에 개행을 삽입합니다. 메타데이터 필드와 일반 필드 사이에도 개행을 삽입합니다.

    -   카탈로그의 `.h` 파일이 열의 기본값을 지정하고 데이터 항목이 그와 같은 값을 가지면, `reformat_dat_file.pl`은 데이터 파일에서 그 값을 생략합니다. 이렇게 하면 데이터 표현이 간결하게 유지됩니다.

    -   `reformat_dat_file.pl`은 빈 줄과 주석 줄을 그대로 보존합니다.

    카탈로그 데이터 패치를 제출하기 전에 `reformat_dat_file.pl`을 실행하는 것이 좋습니다. 편의를 위해 `src/include/catalog/`로 이동하여 `make reformat-dat-files`를 실행하기만 하면 됩니다.

-   데이터 표현을 더 작게 만드는 새 방법을 추가하려면, `reformat_dat_file.pl`에 구현하고 데이터를 전체 표현으로 다시 확장하는 방법을 `Catalog::ParseData()`에도 가르쳐야 합니다.

## 68.2.2. OID 할당 {#SYSTEM-CATALOG-OID-ASSIGNMENT}

초기 데이터에 나타나는 카탈로그 행에는 `oid => nnnn` 메타데이터 필드를 써서 수동으로 할당한 OID를 부여할 수 있습니다. 또한 OID를 할당한 경우, `oid_symbol => name` 메타데이터 필드를 써서 그 OID에 대한 C 매크로를 만들 수 있습니다.

미리 로드되는 카탈로그 행은, 미리 로드되는 다른 행에 그 행에 대한 OID 참조가 있으면 미리 할당된 OID를 가져야 합니다. C 코드에서 행의 OID를 참조해야 하는 경우에도 미리 할당된 OID가 필요합니다. 두 경우 모두 해당하지 않으면 `oid` 메타데이터 필드를 생략할 수 있으며, 이 경우 부트스트랩 코드가 OID를 자동으로 할당합니다. 실제로는 일부만 상호 참조되더라도, 보통 주어진 카탈로그의 미리 로드되는 행 전부에 OID를 미리 할당하거나 하나도 할당하지 않습니다.

C 코드에 OID의 실제 숫자 값을 쓰는 것은 매우 나쁜 방식으로 간주됩니다. 항상 매크로를 대신 사용하세요. `pg_proc` OID에 대한 직접 참조는 흔하기 때문에 필요한 매크로를 자동으로 만드는 특별한 메커니즘이 있습니다. `src/backend/utils/Gen_fmgrtab.pl`을 참고하세요. 마찬가지로, 역사적인 이유로 같은 방식으로 이루어지지는 않지만, `pg_type` OID에 대한 매크로를 만드는 자동 방법이 있습니다. 따라서 이 두 카탈로그에서는 `oid_symbol` 항목이 필요하지 않습니다. 시스템 카탈로그와 인덱스의 `pg_class` OID에 대한 매크로도 마찬가지로 자동으로 설정됩니다. 다른 모든 시스템 카탈로그의 경우 필요한 매크로를 `oid_symbol` 항목을 통해 수동으로 지정해야 합니다.

미리 로드되는 새 행에 사용할 수 있는 OID를 찾으려면 `src/include/catalog/unused_oids` 스크립트를 실행하세요. 이 스크립트는 사용되지 않은 OID의 범위를 양 끝을 포함하여 출력합니다(예를 들어 출력 줄 `45-900`은 OID 45부터 900까지가 아직 할당되지 않았음을 의미합니다). 현재 OID 1–9999는 수동 할당을 위해 예약되어 있습니다. `unused_oids` 스크립트는 단순히 카탈로그 헤더와 `.dat` 파일을 훑어보며 나타나지 않는 OID를 찾습니다. `duplicate_oids` 스크립트를 사용하여 실수를 확인할 수도 있습니다. (`genbki.pl`은 손으로 OID를 할당하지 않은 행에 OID를 할당하며, 컴파일 시점에 중복된 OID도 감지합니다.)

즉시 커밋될 것으로 예상되지 않는 패치의 OID를 선택할 때는, 8000–9999 범위에서 무작위로 고른 값부터 시작하여 어느 정도 연속된 OID 그룹을 사용하는 것이 가장 좋습니다. 이렇게 하면 동시에 개발 중인 다른 패치와 OID가 충돌할 위험이 최소화됩니다. 8000–9999 범위를 개발용으로 비워 두기 위해, 패치가 마스터 git 저장소에 커밋된 후에는 그 OID를 그 범위 아래의 사용 가능한 공간으로 다시 번호를 매겨야 합니다. 일반적으로 이 작업은 각 개발 주기가 끝날 무렵에 수행하며, 그 주기에 커밋된 패치가 사용한 모든 OID를 한꺼번에 옮깁니다. 이 목적으로 `renumber_oids.pl` 스크립트를 사용할 수 있습니다. 커밋되지 않은 패치가 최근 커밋된 패치와 OID 충돌을 일으키는 것으로 밝혀지면, 그 상황에서 복구하는 데도 `renumber_oids.pl`이 유용할 수 있습니다.

패치가 할당한 OID의 번호를 다시 매길 수 있다는 이 관례 때문에, 패치가 공식 릴리스에 포함되기 전까지는 패치가 할당한 OID를 안정적인 것으로 간주해서는 안 됩니다. 하지만 릴리스된 뒤에는 수동으로 할당한 객체 OID를 변경하지 않습니다. 그렇게 하면 여러 가지 호환성 문제가 생기기 때문입니다.

`genbki.pl`이 수동으로 할당된 OID가 없는 카탈로그 항목에 OID를 할당해야 하면 10000–11999 범위의 값을 사용합니다. 서버의 OID 카운터는 부트스트랩 실행이 시작될 때 10000으로 설정되므로, 부트스트랩 처리 중에 즉석에서 만들어지는 객체도 이 범위의 OID를 받습니다. (일반적인 OID 할당 메커니즘이 충돌을 방지합니다.)

OID가 `FirstUnpinnedObjectId`(12000)보다 작은 객체는 "고정된(pinned)" 것으로 간주되어 삭제할 수 없습니다. (소수의 예외가 있으며 `IsPinnedObject()`에 하드코딩되어 있습니다.) initdb는 고정되지 않은 객체를 만들 준비가 되는 즉시 OID 카운터를 `FirstUnpinnedObjectId`까지 강제로 올립니다. 따라서 `information_schema.sql` 스크립트를 실행하는 동안 만들어지는 객체처럼 initdb의 후반 단계에서 만들어지는 객체는 고정되지 않지만, `genbki.pl`이 아는 모든 객체는 고정됩니다.

일반적인 데이터베이스 작동 중에 할당되는 OID는 16384 이상으로 제한됩니다. 이렇게 하면 10000–16383 범위를 `genbki.pl`이나 initdb 중에 자동으로 할당되는 OID를 위해 비워 둘 수 있습니다. 이렇게 자동으로 할당된 OID는 안정적인 것으로 간주되지 않으며, 설치마다 다를 수 있습니다.

## 68.2.3. OID 참조 조회 {#SYSTEM-CATALOG-OID-REFERENCES}

원칙적으로는 참조하는 필드에 참조되는 행의 미리 할당된 OID를 쓰기만 하면 한 초기 카탈로그 행에서 다른 행으로의 상호 참조를 작성할 수 있습니다. 하지만 이는 오류가 발생하기 쉽고, 읽기 어려우며, 새로 할당된 OID의 번호를 다시 매기면 깨질 수 있으므로 프로젝트 정책에 어긋납니다. 따라서 `genbki.pl`은 대신 심벌 참조를 작성하는 메커니즘을 제공합니다. 규칙은 다음과 같습니다.

-   특정 카탈로그 열에서 심벌 참조를 사용하려면 열의 정의에 `BKI_LOOKUP(lookuprule)`을 붙입니다. 여기서 `lookuprule`은 참조되는 카탈로그의 이름(예: `pg_proc`)입니다. `BKI_LOOKUP`은 `Oid`, `regproc`, `oidvector`, `Oid[]` 타입의 열에 붙일 수 있습니다. 뒤의 두 경우에는 배열의 각 요소에 대해 조회를 수행함을 의미합니다.

-   문자 집합 인코딩을 참조하기 위해 정수 열에 `BKI_LOOKUP(encoding)`을 붙이는 것도 허용됩니다. 인코딩은 현재 카탈로그 OID로 표현되지 않지만, `genbki.pl`이 아는 값의 집합을 가지고 있습니다.

-   일부 카탈로그 열에서는 항목이 유효한 참조 대신 0이 될 수 있습니다. 이것이 허용되면 `BKI_LOOKUP` 대신 `BKI_LOOKUP_OPT`를 쓰세요. 그러면 항목에 `0`을 쓸 수 있습니다. (열이 `regproc`으로 선언되어 있으면 선택적으로 `0` 대신 `-`를 쓸 수 있습니다.) 이 특별한 경우를 제외하고 `BKI_LOOKUP` 열의 모든 항목은 심벌 참조여야 합니다. `genbki.pl`은 인식할 수 없는 이름에 대해 경고합니다.

-   대부분의 카탈로그 객체는 단순히 이름으로 참조합니다. 타입 이름은 참조되는 `pg_type` 항목의 `typname`과 정확히 일치해야 한다는 점에 유의하세요. `int4`에 대한 `integer`와 같은 별칭은 사용할 수 없습니다.

-   함수는 `pg_proc.dat` 항목 중에서 고유하면 `proname`으로 나타낼 수 있습니다(이는 regproc 입력처럼 작동합니다). 그렇지 않으면 regprocedure처럼 `proname(argtypename,argtypename,...)`으로 쓰세요. 인수 타입 이름은 `pg_proc.dat` 항목의 `proargtypes` 필드에 있는 것과 정확히 같은 철자로 써야 합니다. 공백을 넣지 마세요.

-   연산자는 `oprname(lefttype,righttype)`으로 나타내며, 타입 이름을 `pg_operator.dat` 항목의 `oprleft`와 `oprright` 필드에 나타나는 그대로 씁니다. (단항 연산자의 생략된 피연산자에는 `0`을 씁니다.)

-   연산자 클래스와 연산자 패밀리의 이름은 접근 메서드 안에서만 고유하므로 `access_method_name/object_name`으로 나타냅니다.

-   이 경우들 중 어느 것에도 스키마 한정에 대한 규정은 없습니다. 부트스트랩 중에 만들어지는 모든 객체는 `pg_catalog` 스키마에 있을 것으로 예상됩니다.

`genbki.pl`은 실행되는 동안 모든 심벌 참조를 해석하고, 내보내는 BKI 파일에 단순한 숫자 OID를 넣습니다. 따라서 부트스트랩 백엔드가 심벌 참조를 다룰 필요가 없습니다.

카탈로그에 조회가 필요한 초기 데이터가 없더라도 OID 참조 열을 `BKI_LOOKUP`이나 `BKI_LOOKUP_OPT`로 표시하는 것이 바람직합니다. 그러면 `genbki.pl`이 시스템 카탈로그에 존재하는 외래 키 관계를 기록할 수 있습니다. 이 정보는 회귀 테스트에서 잘못된 항목을 확인하는 데 사용됩니다. `BKI_LOOKUP`으로 처리하기에 너무 복잡한 외래 키 관계(일반적으로 다중 열 외래 키)를 선언하는 데 사용하는 `DECLARE_FOREIGN_KEY`, `DECLARE_FOREIGN_KEY_OPT`, `DECLARE_ARRAY_FOREIGN_KEY`, `DECLARE_ARRAY_FOREIGN_KEY_OPT` 매크로도 참고하세요.

## 68.2.4. 배열 타입의 자동 생성 {#SYSTEM-CATALOG-AUTO-ARRAY-TYPES}

대부분의 스칼라 데이터 타입에는 대응하는 배열 타입이 있어야 합니다(즉, 요소 타입이 그 스칼라 타입이고 스칼라 타입의 `pg_type` 항목의 `typarray` 필드가 참조하는 표준 varlena 배열 타입). `genbki.pl`은 대부분의 경우 배열 타입에 대한 `pg_type` 항목을 자동으로 생성할 수 있습니다.

이 기능을 사용하려면 스칼라 타입의 `pg_type` 항목에 배열 타입에 사용할 OID를 지정하는 `array_type_oid => nnnn` 메타데이터 필드를 쓰기만 하면 됩니다. 그러면 `typarray` 필드는 그 OID로 자동으로 채워지므로 생략할 수 있습니다.

생성된 배열 타입의 이름은 스칼라 타입의 이름 앞에 밑줄을 붙인 것입니다. 배열 항목의 다른 필드는 `pg_type.h`의 `BKI_ARRAY_DEFAULT(value)` 어노테이션으로 채우거나, 어노테이션이 없으면 스칼라 타입에서 복사합니다. (`typalign`에 대한 특별한 경우도 있습니다.) 그런 다음 두 항목의 `typelem`과 `typarray` 필드가 서로를 상호 참조하도록 설정합니다.

## 68.2.5. 데이터 파일 편집 방법 {#SYSTEM-CATALOG-RECIPES}

다음은 카탈로그 데이터 파일을 갱신할 때 흔한 작업을 수행하는 가장 쉬운 방법에 대한 몇 가지 제안입니다.

**기본값이 있는 새 열을 카탈로그에 추가하기:** `BKI_DEFAULT(value)` 어노테이션과 함께 헤더 파일에 열을 추가합니다. 데이터 파일은 기본값이 아닌 값이 필요한 기존 행에 필드를 추가하는 정도로만 조정하면 됩니다.

**기본값이 없는 기존 열에 기본값 추가하기:** 헤더 파일에 `BKI_DEFAULT` 어노테이션을 추가한 다음, `make reformat-dat-files`를 실행하여 이제 중복된 필드 항목을 제거합니다.

**기본값이 있든 없든 열 제거하기:** 헤더에서 열을 제거한 다음, `make reformat-dat-files`를 실행하여 이제 쓸모없는 필드 항목을 제거합니다.

**기존 기본값 변경 또는 제거하기:** 헤더 파일을 단순히 변경할 수는 없습니다. 그러면 현재 데이터가 잘못 해석되기 때문입니다. 먼저 `make expand-dat-files`를 실행하여 모든 기본값을 명시적으로 삽입한 상태로 데이터 파일을 다시 쓴 다음, `BKI_DEFAULT` 어노테이션을 변경하거나 제거하고, `make reformat-dat-files`를 실행하여 불필요한 필드를 다시 제거합니다.

**임시 대량 편집:** `reformat_dat_file.pl`은 여러 종류의 대량 변경을 수행하도록 수정하여 사용할 수 있습니다. 일회성 코드를 삽입할 수 있는 위치를 보여 주는 블록 주석을 찾아보세요. 다음 예제에서는 `pg_proc`의 두 불리언 필드를 하나의 char 필드로 통합합니다.

1.  기본값이 있는 새 열을 `pg_proc.h`에 추가합니다.

    ```text
    +    /* see PROKIND_ categories below */
    +    char        prokind BKI_DEFAULT(f);
    ```

2.  `reformat_dat_file.pl`을 기반으로 적절한 값을 즉석에서 삽입하는 새 스크립트를 만듭니다.

    ```text
    -           # At this point we have the full row in memory as a hash
    -           # and can do any operations we want. As written, it only
    -           # removes default values, but this script can be adapted to
    -           # do one-off bulk-editing.
    +           # One-off change to migrate to prokind
    +           # Default has already been filled in by now, so change to other
    +           # values as appropriate
    +           if ($values{proisagg} eq 't')
    +           {
    +               $values{prokind} = 'a';
    +           }
    +           elsif ($values{proiswindow} eq 't')
    +           {
    +               $values{prokind} = 'w';
    +           }
    ```

3.  새 스크립트를 실행합니다.

    ```bash
    $ cd src/include/catalog
    $ perl  rewrite_dat_with_prokind.pl  pg_proc.dat
    ```

    이 시점에서 `pg_proc.dat`에는 `prokind`, `proisagg`, `proiswindow` 세 열이 모두 있지만, 기본값이 아닌 값을 가진 행에만 나타납니다.

4.  `pg_proc.h`에서 이전 열을 제거합니다.

    ```text
    -    /* is it an aggregate? */
    -    bool        proisagg BKI_DEFAULT(f);
    -
    -    /* is it a window function? */
    -    bool        proiswindow BKI_DEFAULT(f);
    ```

5.  마지막으로 `make reformat-dat-files`를 실행하여 `pg_proc.dat`에서 쓸모없는 이전 항목을 제거합니다.

대량 편집에 사용된 스크립트의 추가 예제는 다음 메시지에 첨부된 `convert_oid2name.pl`과 `remove_pg_type_oid_symbols.pl`을 참고하세요. [https://www.postgresql.org/message-id/CAJVSVGVX8gXnPm+Xa=DxR7kFYprcQ1tNcCT5D0O3ShfnM6jehA@mail.gmail.com](https://www.postgresql.org/message-id/CAJVSVGVX8gXnPm+Xa=DxR7kFYprcQ1tNcCT5D0O3ShfnM6jehA@mail.gmail.com)
