<!-- 원문: https://www.postgresql.org/docs/19/lo-intro.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 33.1. 소개 {#LO-INTRO}

모든 대용량 객체는 [`pg_largeobject`](https://www.postgresql.org/docs/19/catalog-pg-largeobject.html)라는 단일 시스템 테이블에 저장됩니다. 각 대용량 객체에는 시스템 테이블 [`pg_largeobject_metadata`](https://www.postgresql.org/docs/19/catalog-pg-largeobject-metadata.html)에도 항목이 있습니다. 대용량 객체는 표준 파일 작업과 비슷한 읽기/쓰기 API를 사용하여 생성, 수정, 삭제할 수 있습니다.

PostgreSQL은 단일 데이터베이스 페이지보다 큰 값을 테이블별 보조 저장 영역에 자동으로 저장하는 ["TOAST"](https://www.postgresql.org/docs/19/storage-toast.html)라는 저장 시스템도 지원합니다. 이로 인해 대용량 객체 기능은 부분적으로 구식이 되었습니다. 대용량 객체 기능에 남아 있는 한 가지 장점은 최대 4TB 크기의 값을 허용한다는 것이며, TOAST된 필드는 최대 1GB까지만 가능합니다. 또한 대용량 객체의 일부를 읽고 갱신하는 것은 효율적으로 할 수 있는 반면, TOAST된 필드에 대한 대부분의 작업은 전체 값을 한 단위로 읽거나 씁니다.
