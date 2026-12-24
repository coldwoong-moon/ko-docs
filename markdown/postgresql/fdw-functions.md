<!-- 원문: https://www.postgresql.org/docs/19/fdw-functions.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 58.1. 외부 데이터 래퍼 함수 {#FDW-FUNCTIONS}

FDW 작성자는 핸들러 함수를 구현해야 하며, 선택적으로 검증 함수(validator function)도 구현할 수 있습니다. 두 함수 모두 version-1 인터페이스를 사용하여 C 같은 컴파일 언어로 작성해야 합니다. C 언어 호출 규약과 동적 로딩에 대한 자세한 내용은 [36.10절](xfunc-c.md)을 참고하세요.

핸들러 함수는 플래너, 실행기, 여러 유지 관리 명령이 호출할 콜백 함수에 대한 함수 포인터의 구조체를 반환하기만 합니다. FDW를 작성하는 노력의 대부분은 이 콜백 함수들을 구현하는 데 들어갑니다. 핸들러 함수는 인수를 받지 않고 특수한 의사 타입 `fdw_handler`를 반환하는 것으로 PostgreSQL에 등록해야 합니다. 콜백 함수는 일반 C 함수이며 SQL 수준에서는 보이지 않고 호출할 수도 없습니다. 콜백 함수는 [58.2절](fdw-callbacks.md)에서 설명합니다.

검증 함수는 자신의 외부 데이터 래퍼뿐 아니라 그 래퍼를 사용하는 외부 서버, 사용자 매핑, 외부 테이블에 대한 `CREATE`와 `ALTER` 명령에 지정된 옵션을 검증하는 일을 담당합니다. 검증 함수는 두 개의 인수, 즉 검증할 옵션을 담은 text 배열과 옵션이 연결된 객체의 유형을 나타내는 OID를 받는 것으로 등록해야 합니다. 후자는 객체가 저장될 시스템 카탈로그의 OID에 해당하며, 다음 중 하나입니다.

-   `AttributeRelationId`

-   `ForeignDataWrapperRelationId`

-   `ForeignServerRelationId`

-   `ForeignTableRelationId`

-   `UserMappingRelationId`

검증 함수를 제공하지 않으면 객체 생성 시점이나 객체 변경 시점에 옵션을 검사하지 않습니다.
