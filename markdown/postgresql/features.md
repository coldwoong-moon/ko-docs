<!-- 원문: https://www.postgresql.org/docs/19/features.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 부록 D. SQL 표준 준수 {#FEATURES}

이 절에서는 PostgreSQL이 현재 SQL 표준을 어느 정도 준수하는지 개괄하고자 합니다. 다음 정보는 표준 준수에 대한 완전한 진술은 아니지만, 사용자에게 합리적이고 유용한 만큼 자세하게 주요 주제를 다룹니다.

SQL 표준의 공식 이름은 ISO/IEC 9075 "Database Language SQL"입니다. 표준의 개정판은 때때로 발표되며, 가장 최근의 업데이트는 2023년에 나왔습니다. 2023년 버전은 ISO/IEC 9075:2023 또는 간단히 SQL:2023이라고 합니다. 그 이전 버전은 SQL:2016, SQL:2011, SQL:2008, SQL:2006, SQL:2003, SQL:1999, SQL-92였습니다. 각 버전은 이전 버전을 대체하므로, 이전 버전을 준수한다는 주장은 공식적인 가치가 없습니다. PostgreSQL 개발은 표준의 최신 공식 버전을 준수하는 것을 목표로 하되, 그러한 준수가 전통적인 기능이나 상식과 모순되지 않는 범위에서 그렇게 합니다. SQL 표준이 요구하는 많은 기능이 지원되지만, 때로는 구문이나 기능이 약간 다릅니다. 시간이 지남에 따라 표준 준수를 향한 추가적인 진전을 기대할 수 있습니다.

SQL-92는 준수를 위한 세 가지 기능 집합인 Entry, Intermediate, Full을 정의했습니다. SQL 표준 준수를 주장하는 대부분의 데이터베이스 관리 시스템은 Entry 수준만 준수했습니다. Intermediate와 Full 수준의 전체 기능 집합은 너무 방대하거나 기존 동작과 충돌했기 때문입니다.

SQL:1999부터 SQL 표준은 SQL-92에 있던 비효율적으로 넓은 세 가지 수준 대신 많은 수의 개별 기능을 정의합니다. 이러한 기능의 큰 부분 집합은 "Core" 기능을 나타내며, 표준을 준수하는 모든 SQL 구현은 이를 제공해야 합니다. 나머지 기능은 순전히 선택 사항입니다.

표준은 여러 부분으로 나뉘며, 각 부분은 약칭으로도 알려져 있습니다.

-   ISO/IEC 9075-1 프레임워크(SQL/Framework)

-   ISO/IEC 9075-2 기초(SQL/Foundation)

-   ISO/IEC 9075-3 호출 수준 인터페이스(SQL/CLI)

-   ISO/IEC 9075-4 영구 저장 모듈(SQL/PSM)

-   ISO/IEC 9075-9 외부 데이터 관리(SQL/MED)

-   ISO/IEC 9075-10 객체 언어 바인딩(SQL/OLB)

-   ISO/IEC 9075-11 정보 및 정의 스키마(SQL/Schemata)

-   ISO/IEC 9075-13 Java 언어를 사용하는 루틴과 타입(SQL/JRT)

-   ISO/IEC 9075-14 XML 관련 명세(SQL/XML)

-   ISO/IEC 9075-15 다차원 배열(SQL/MDA)

-   ISO/IEC 9075-16 프로퍼티 그래프 쿼리(SQL/PGQ)

일부 파트 번호는 사용되지 않거나 더 이상 사용되지 않는다는 점에 유의하세요.

PostgreSQL 코어는 파트 1, 2, 9, 11, 14를 다룹니다. 파트 3은 ODBC 드라이버가 다루고 파트 13은 PL/Java 플러그인이 다루지만, 이러한 구성 요소에 대해 정확한 준수 여부는 현재 검증하지 않고 있습니다. 현재 PostgreSQL에는 파트 4, 10, 15, 16의 구현이 없습니다.

PostgreSQL은 SQL:2023의 주요 기능 대부분을 지원합니다. 완전한 Core 준수에 필요한 필수 기능 177개 중에서 PostgreSQL은 적어도 170개를 준수합니다. 또한 지원되는 선택적 기능의 목록도 깁니다. 이 글을 쓰는 시점에 Core SQL:2023을 완전히 준수한다고 주장하는 데이터베이스 관리 시스템의 현재 버전은 없다는 점을 언급할 만합니다.

다음 두 절에서는 PostgreSQL이 지원하는 기능의 목록을 제공한 다음, SQL:2023에 정의되어 있지만 PostgreSQL이 아직 지원하지 않는 기능의 목록을 제공합니다. 두 목록 모두 대략적인 것입니다. 지원되는 것으로 나열된 기능에 표준을 준수하지 않는 사소한 세부 사항이 있을 수 있으며, 지원되지 않는 기능의 상당 부분이 실제로는 구현되어 있을 수도 있습니다. 무엇이 동작하고 무엇이 동작하지 않는지에 대한 가장 정확한 정보는 항상 문서의 본문에 있습니다.

!!! note "Note"

    하이픈이 들어 있는 기능 코드는 하위 기능입니다. 따라서 특정 하위 기능이 지원되지 않으면, 다른 하위 기능이 일부 지원되더라도 주 기능은 지원되지 않는 것으로 나열됩니다.

**목차**

-   [D.1. 지원하는 기능](features-sql-standard.md)
-   [D.2. 지원하지 않는 기능](unsupported-features-sql-standard.md)
-   [D.3. XML 제한과 SQL/XML 적합성](xml-limits-conformance.md)
    -   [D.3.1. 쿼리는 XPath 1.0으로 제한됨](xml-limits-conformance.md#FUNCTIONS-XML-LIMITS-XPATH1)
    -   [D.3.2. 구현의 부수적인 제한](xml-limits-conformance.md#FUNCTIONS-XML-LIMITS-POSTGRESQL)
