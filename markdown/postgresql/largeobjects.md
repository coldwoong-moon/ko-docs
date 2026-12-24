<!-- 원문: https://www.postgresql.org/docs/19/largeobjects.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 33장. 대용량 객체 {#LARGEOBJECTS}

PostgreSQL에는 특별한 대용량 객체 구조에 저장된 사용자 데이터에 스트림 방식으로 접근할 수 있게 하는 *대용량 객체(large object)* 기능이 있습니다. 스트리밍 접근은 너무 커서 전체를 한꺼번에 편리하게 조작할 수 없는 데이터 값을 다룰 때 유용합니다.

이 장에서는 PostgreSQL 대용량 객체 데이터의 구현과 프로그래밍 및 쿼리 언어 인터페이스를 설명합니다. 이 장의 예제에는 libpq C 라이브러리를 사용하지만, PostgreSQL에 고유한 대부분의 프로그래밍 인터페이스는 동등한 기능을 지원합니다. 다른 인터페이스는 큰 값에 대한 일반적인 지원을 제공하기 위해 내부적으로 대용량 객체 인터페이스를 사용할 수 있습니다. 이에 관해서는 여기에서 설명하지 않습니다.

**목차**

-   [33.1. 소개](lo-intro.md)
-   [33.2. 구현 특징](lo-implementation.md)
-   [33.3. 클라이언트 인터페이스](lo-interfaces.md)
    -   [33.3.1. 대용량 객체 생성하기](lo-interfaces.md#LO-CREATE)
    -   [33.3.2. 대용량 객체 가져오기](lo-interfaces.md#LO-IMPORT)
    -   [33.3.3. 대용량 객체 내보내기](lo-interfaces.md#LO-EXPORT)
    -   [33.3.4. 기존 대용량 객체 열기](lo-interfaces.md#LO-OPEN)
    -   [33.3.5. 대용량 객체에 데이터 쓰기](lo-interfaces.md#LO-WRITE)
    -   [33.3.6. 대용량 객체에서 데이터 읽기](lo-interfaces.md#LO-READ)
    -   [33.3.7. 대용량 객체에서 위치 이동하기](lo-interfaces.md#LO-SEEK)
    -   [33.3.8. 대용량 객체의 현재 위치 얻기](lo-interfaces.md#LO-TELL)
    -   [33.3.9. 대용량 객체 자르기](lo-interfaces.md#LO-TRUNCATE)
    -   [33.3.10. 대용량 객체 디스크립터 닫기](lo-interfaces.md#LO-CLOSE)
    -   [33.3.11. 대용량 객체 제거하기](lo-interfaces.md#LO-UNLINK)
-   [33.4. 서버 측 함수](lo-funcs.md)
-   [33.5. 예제 프로그램](lo-examplesect.md)
