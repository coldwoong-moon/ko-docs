<!-- 원문: https://www.postgresql.org/docs/19/bki.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 68장. 시스템 카탈로그 선언과 초기 내용 {#BKI}

PostgreSQL은 테이블과 함수 같은 데이터베이스 객체의 존재와 프로퍼티를 추적하기 위해 다양한 시스템 카탈로그를 사용합니다. 물리적으로는 시스템 카탈로그와 일반 사용자 테이블 사이에 차이가 없지만, 백엔드 C 코드는 각 카탈로그의 구조와 프로퍼티를 알고 있으며 낮은 수준에서 직접 조작할 수 있습니다. 따라서 예를 들어 카탈로그의 구조를 작동 중에 변경하려고 시도하는 것은 바람직하지 않습니다. 그렇게 하면 카탈로그의 행이 배치되는 방식에 대해 C 코드에 내장된 가정이 깨집니다. 하지만 카탈로그의 구조는 메이저 버전 간에 변경될 수 있습니다.

카탈로그의 구조는 소스 트리의 `src/include/catalog/` 디렉터리에 있는 특별한 형식의 C 헤더 파일에 선언되어 있습니다. 각 카탈로그마다 카탈로그의 이름을 딴 헤더 파일이 있으며(예: `pg_class`의 경우 `pg_class.h`), 이 파일은 카탈로그가 가진 열의 집합과 OID 같은 다른 몇 가지 기본 프로퍼티를 정의합니다.

많은 카탈로그에는 시스템이 SQL 명령을 실행할 수 있는 상태에 이르도록 initdb의 "부트스트랩" 단계에서 로드해야 하는 초기 데이터가 있습니다. (예를 들어 `pg_class.h`에는 자기 자신에 대한 항목과 다른 각 시스템 카탈로그 및 인덱스에 대한 항목이 있어야 합니다.) 이 초기 데이터는 역시 `src/include/catalog/` 디렉터리에 저장된 데이터 파일에 편집 가능한 형태로 보관됩니다. 예를 들어 `pg_proc.dat`는 `pg_proc` 카탈로그에 삽입해야 하는 모든 초기 행을 설명합니다.

카탈로그 파일을 만들고 이 초기 데이터를 로드하기 위해, 부트스트랩 모드로 실행되는 백엔드는 명령과 초기 데이터가 들어 있는 BKI(Backend Interface) 파일을 읽습니다. 이 모드에서 사용하는 `postgres.bki` 파일은 PostgreSQL 배포판을 빌드하는 동안 `genbki.pl`이라는 Perl 스크립트가 앞에서 언급한 헤더 파일과 데이터 파일로부터 준비합니다. `postgres.bki`는 특정 PostgreSQL 릴리스에 고유하지만 플랫폼과는 무관하며, 설치 트리의 `share` 하위 디렉터리에 설치됩니다.

`genbki.pl`은 각 카탈로그에 대한 파생 헤더 파일도 생성합니다. 예를 들어 `pg_class` 카탈로그에 대해서는 `pg_class_d.h`를 생성합니다. 이 파일에는 자동으로 생성된 매크로 정의가 들어 있으며, 특정 카탈로그를 읽는 클라이언트 C 코드에 유용할 수 있는 다른 매크로, 열거형 선언 등이 들어 있을 수도 있습니다.

대부분의 PostgreSQL 개발자는 BKI 파일에 직접 신경 쓸 필요가 없지만, 백엔드에 사소하지 않은 기능을 추가할 때는 거의 언제나 카탈로그 헤더 파일이나 초기 데이터 파일을 수정해야 합니다. 이 장의 나머지 부분에서는 이에 대한 정보를 제공하고, 완결성을 위해 BKI 파일 형식을 설명합니다.

**목차**

-   [68.1. 시스템 카탈로그 선언 규칙](system-catalog-declarations.md)
-   [68.2. 시스템 카탈로그 초기 데이터](system-catalog-initial-data.md)
    -   [68.2.1. 데이터 파일 형식](system-catalog-initial-data.md#SYSTEM-CATALOG-INITIAL-DATA-FORMAT)
    -   [68.2.2. OID 할당](system-catalog-initial-data.md#SYSTEM-CATALOG-OID-ASSIGNMENT)
    -   [68.2.3. OID 참조 조회](system-catalog-initial-data.md#SYSTEM-CATALOG-OID-REFERENCES)
    -   [68.2.4. 배열 타입의 자동 생성](system-catalog-initial-data.md#SYSTEM-CATALOG-AUTO-ARRAY-TYPES)
    -   [68.2.5. 데이터 파일 편집 방법](system-catalog-initial-data.md#SYSTEM-CATALOG-RECIPES)
-   [68.3. BKI 파일 형식](bki-format.md)
-   [68.4. BKI 명령](bki-commands.md)
-   [68.5. 부트스트랩 BKI 파일의 구조](bki-structure.md)
-   [68.6. BKI 예제](bki-example.md)
